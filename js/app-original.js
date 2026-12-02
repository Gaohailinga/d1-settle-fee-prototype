window.D1 = window.D1 || {};

D1.renderNav = function () {
  const nav = document.getElementById('prototype-nav');
  nav.innerHTML = D1.routes.map(group => `<section class="nav-group"><div class="nav-group-title">${group.group}<span>${group.system}</span></div>${group.items.map(item => `<button class="nav-item ${D1.state.route === item[0] ? 'active' : ''}" data-go="${item[0]}">${D1.icon(item[2])}<span class="nav-item-label">${item[1]}</span>${item[0] === 'mobile-open' || item[0] === 'csp-sign' ? '<span class="nav-item-badge">核心</span>' : ''}</button>`).join('')}</section>`).join('');
  const openRoutes = ['mobile-entry', 'mobile-open', 'mobile-open-approval'];
  const changeRoutes = ['mobile-change-entry', 'mobile-change', 'mobile-change-approval'];
  const activeFlow = openRoutes.includes(D1.state.route) ? 'open' : changeRoutes.includes(D1.state.route) ? 'change' : '';
  document.querySelectorAll('#business-topnav [data-nav-flow]').forEach(item => {
    const active = item.dataset.navFlow === activeFlow;
    item.classList.toggle('active', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
};

D1.renderReview = function () {
  if (!D1.reviewMode) return;
  const meta = D1.meta[D1.state.route];
  document.getElementById('review-title').textContent = meta.title;
  document.getElementById('review-content').innerHTML = `<section class="review-section"><h3>页面规则</h3><ul class="review-list">${meta.notes.map(n => `<li>${n}</li>`).join('')}</ul></section><section class="review-section"><h3>评审提示</h3><div class="review-callout">${meta.callout}</div></section><section class="review-section"><h3>交互演示</h3><div class="review-demo">${meta.demos.map(d => `<button class="button button-secondary" data-action="${d[1]}">${d[0]}</button>`).join('')}</div></section>`;
};

D1.render = function () {
  const route = D1.state.route;
  const renderer = D1.mobileRenderers[route] || D1.desktopRenderers[route] || D1.mobileRenderers['mobile-entry'];
  const app = document.getElementById('app');
  if (app.contains(document.activeElement) && document.activeElement !== document.body) document.activeElement.blur();
  app.innerHTML = renderer();
  D1.renderNav();
  D1.renderReview();
  document.title = `${D1.meta[route].title}｜D+1 产品开通原型`;
  if (location.hash !== `#${route}`) history.replaceState(null, '', `#${route}`);
};

D1.go = function (route) {
  if (!D1.meta[route]) return;
  if (route === 'csp-complete') { D1.state.signed = true; if (D1.applySignedConfiguration) D1.applySignedConfiguration(); }
  if (route === 'mobile-change') { D1.state.changeEditing = false; D1.resetChangeFromEffective(); }
  D1.state.route = route;
  D1.closeModal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  D1.render();
};

D1.toast = function (message, type = 'success') {
  const region = document.getElementById('toast-region');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  region.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
};

D1.modal = function (title, body, footer = '', size = '') {
  const head = title !== null ? `<header class="modal-header"><h3>${title}</h3><button class="modal-close" data-action="close-modal" aria-label="关闭">×</button></header>` : '';
  document.getElementById('modal-root').innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal ${size}" role="dialog" aria-modal="true" aria-label="${title || '对话框'}">${head}<div class="modal-body">${body}</div>${footer ? `<footer class="modal-footer">${footer}</footer>` : ''}</section></div>`;
};
D1.closeModal = function () { document.getElementById('modal-root').innerHTML = ''; };

D1.validateFee = function (kind, opts = {}) {
  return D1.validateFeeObject(D1.state[kind], kind, { redLine: true, ...opts });
};

/* 通用费率校验：收费方式必填；仅笔笔收/节假日收校验费率类型、费率值；
   费率值不可为 0 且不可低于代理成本；保底/封顶允许 0（表示未设置），两个非零值同时填写时保底不得高于封顶 */
D1.feeRateTypes = function (fee) {
  return Array.isArray(fee.rateTypes) ? fee.rateTypes : (fee.rateType ? [fee.rateType] : []);
};

/* 保底/封顶联动校验：两个非零值同时填写时封顶值必须大于保底值 */
D1.limitViolation = function (fee) {
  const min = Number(fee.min), max = Number(fee.max);
  return min > 0 && max > 0 && max <= min;
};

/* 提交时保底/封顶校验弹窗：优先级最高，先于其他校验展示 */
D1.showLimitModal = function () {
  D1.modal('提示', `<div class="modal-message"><div class="modal-message-icon">!</div><div><strong>封顶值需大于保底值</strong><p>保底值与封顶值均已填写且不为 0 时，封顶值必须大于保底值，请调整后重新提交。</p></div></div>`, '<button class="button button-primary" data-action="close-modal">知道了</button>', 'modal-sm');
};

/* 通用费率矩阵校验：open（产品开通）与 change（费率变更）共用同一套规则。
   八项必填、0 值合法；保底/封顶均非 0 时封顶必须大于保底。 */
D1.rateMatrixFor = function (kind) {
  const fee = D1.state[kind];
  if (!fee.rateMatrix) fee.rateMatrix = D1.matrixFromFee(fee);
  return fee.rateMatrix;
};
D1.rateMatrixError = function (kind, method, key) {
  const group = D1.rateMatrixFor(kind)[method] || {};
  const value = String(group[key] ?? '').trim();
  const label = { percentage: '百分比费率', fixed: '固定值费率', min: '保底值', max: '封顶值' }[key] || '费率';
  if (value === '') return '请填写';
  const decimals = key === 'percentage' ? 4 : 2;
  if (!new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`).test(value)) return `${label}须不小于 0 且最多 ${decimals} 位小数`;
  const number = Number(value);
  if (key === 'percentage' && number > 100) return '百分比费率不能大于 100%';
  if (key === 'percentage' && number > 0 && number < 0.2) return '费率值低于成本，请核实后配置！';
  return '';
};
D1.rateMatrixLimitViolation = function (kind) {
  return Object.values(D1.rateMatrixFor(kind)).some(group => D1.limitViolation(group));
};
D1.rateMatrixLowRateFields = function (kind) {
  return Object.entries(D1.rateMatrixFor(kind)).flatMap(([method, group]) => {
    const number = Number(group.percentage);
    return number > 0 && number < 0.25
      ? [{ label: `${method} 百分比费率`, value: D1.formatFeeNumber(group.percentage) }]
      : [];
  });
};
D1.validateRateMatrix = function (kind) {
  let valid = true;
  const prefix = kind === 'change' ? 'change' : 'open';
  document.querySelectorAll(`[data-field^="${prefix}-"]`).forEach(el => el.classList.remove('has-error'));
  ['笔笔收', '节假日收'].forEach(method => ['percentage', 'fixed', 'min', 'max'].forEach(key => {
    const message = D1.rateMatrixError(kind, method, key);
    if (!message) return;
    valid = false;
    const wrapper = document.querySelector(`[data-field="${prefix}-${method}-${key}"]`);
    if (wrapper) {
      wrapper.classList.add('has-error');
      const node = wrapper.querySelector('.form-error');
      if (node) node.textContent = message;
    }
  }));
  return valid;
};
/* 变更页从当前生效配置初始化：深拷贝矩阵，避免与生效配置共享引用 */
D1.resetChangeFromEffective = function () {
  const effective = D1.rateMatrixFor('effective');
  Object.assign(D1.state.change, D1.state.effective, { material: false });
  D1.state.change.rateMatrix = D1.cloneRateMatrix(effective);
};

/* 兼容旧调用（评审版共享实现） */
D1.openRateMatrix = function () { return D1.rateMatrixFor('open'); };
D1.openRateError = function (method, key) { return D1.rateMatrixError('open', method, key); };
D1.openLimitViolation = function () { return D1.rateMatrixLimitViolation('open'); };
D1.openLowRateFields = function () { return D1.rateMatrixLowRateFields('open'); };
D1.validateOpenFee = function () { return D1.validateRateMatrix('open'); };

/* 按各产品 schema 校验字段：必填、数值、小数位（% 4 位、元 2 位），允许 0 */
D1.validateFeeObject = function (fee, prefix, opts = {}) {
  let valid = true;
  if (!opts.keepErrors) document.querySelectorAll('[data-field]').forEach(el => el.classList.remove('has-error'));
  const error = (field, message) => {
    valid = false;
    const wrapper = document.querySelector(`[data-field="${prefix}-${field}"]`);
    if (wrapper) wrapper.classList.add('has-error');
    if (message) { const node = wrapper?.querySelector('.form-error'); if (node) node.textContent = message; }
  };
  const charging = ['笔笔收', '节假日收'].includes(fee.chargeType);
  if (!['笔笔收', '节假日收'].includes(fee.chargeType)) error('charge', '请选择收费方式');
  if (charging) {
    const types = D1.feeRateTypes(fee);
    if (!types.length) error('type', '请至少选择一种费率类型');
    if (types.includes('百分比')) {
      const pattern = /^\d+(?:\.\d{1,4})?$/;
      if (!fee.rate || !pattern.test(fee.rate) || Number(fee.rate) <= 0) error('rate', '');
      else if (Number(fee.rate) < 0.2) error('rate', '费率值低于成本，请核实后配置！');
    }
    if (types.includes('固定值')) {
      const pattern = /^\d+(?:\.\d{1,2})?$/;
      if (!fee.fixedRate || !pattern.test(fee.fixedRate) || Number(fee.fixedRate) <= 0) error('fixedRate', '');
    }
    const moneyPattern = /^\d+(?:\.\d{1,2})?$/;
    if (fee.min && (!moneyPattern.test(fee.min) || Number(fee.min) < 0)) error('min', '保底值须不小于 0 且最多两位小数');
    if (fee.max && (!moneyPattern.test(fee.max) || Number(fee.max) < 0)) error('max', '封顶值须不小于 0 且最多两位小数');
    if (Number(fee.min) > 0 && Number(fee.max) > 0 && moneyPattern.test(fee.min) && moneyPattern.test(fee.max) && Number(fee.min) >= Number(fee.max)) {
      error('min', '保底值需小于封顶值');
      error('max', '封顶值需大于保底值');
    }
  }
  if (!valid && !opts.silent) D1.toast('请检查标红字段后再提交', 'error');
  return valid;
};

/* 兼容读取费率类型：新结构为数组（可同时固定值与百分比），旧结构为单值 */

D1.validateSchemaProduct = function (name, opts = {}) {
  const schema = D1.PRODUCT_SCHEMA[name];
  const fee = D1.productFee(name);
  let valid = true;
  const error = (field, message) => {
    valid = false;
    const wrapper = document.querySelector(`[data-field="pf-${name}-${field}"]`);
    if (wrapper) wrapper.classList.add('has-error');
    if (message) { const node = wrapper?.querySelector('.form-error'); if (node) node.textContent = message; }
  };
  schema.groups.forEach(g => g.fields.forEach(f => {
    const value = fee[f.key];
    const decimals = f.unit === '%' ? 4 : 2;
    const pattern = new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`);
    if (value === '' || value === undefined || !pattern.test(value)) error(f.key, `请输入${f.label}（最多 ${decimals} 位小数）`);
  }));
  if (!valid && !opts.silent) D1.toast('请检查标红字段后再提交', 'error');
  return valid;
};

/* 低费率弹层状态：redlineFor 记录产品名，redlineKind 记录来源表单（open/change） */
D1.showRedlineSheet = function (name, kind) {
  D1.state.redlineFor = name;
  D1.state.redlineKind = kind;
  D1.render();
};

D1.submitFee = function (kind) {
  if (kind === 'open') {
    /* 产品开通填写页：保底/封顶弹窗优先级最高 */
    if (D1.openLimitViolation()) return D1.showLimitModal();
    if (!D1.state.products.length) return D1.toast('请勾选本次要开通的产品', 'error');
    document.querySelectorAll('[data-field]').forEach(el => el.classList.remove('has-error'));
    let valid = D1.validateOpenFee();
    D1.state.products.forEach(name => {
      if (name === 'D+1收费') return;
      if (!D1.validateSchemaProduct(name, { keepErrors: true, silent: true })) valid = false;
    });
    if (!valid) return D1.toast('请检查标红字段后再提交', 'error');
    for (const name of D1.state.products) {
      const fee = D1.productFee(name);
      const low = name === 'D+1收费' ? D1.openLowRateFields() : D1.lowRateFields(name);
      if (low.length && !fee.material) return D1.showRedlineSheet(name, kind);
    }
  } else {
    if (D1.rateMatrixLimitViolation('change')) return D1.showLimitModal();
    if (!D1.validateRateMatrix('change')) return;
    const low = D1.rateMatrixLowRateFields('change');
    if (low.length && !D1.state.change.material) return D1.showRedlineSheet('D+1收费', kind);
  }
  /* 改动4：BD 勾选 D+1收费 时判断机构是否已开通 D1，未开通则询问是否一并开通 */
  if (kind === 'open' && D1.state.products.includes('D+1收费') && !D1.state.orgD1Enabled) {
    D1.state.pendingFeeKind = kind;
    return D1.showD1BundleModal();
  }
  D1.finishFeeSubmit(kind);
};


D1.finishFeeSubmit = function (kind) {
  const isOpen = kind === 'open';
  D1.state[isOpen ? 'openApproval' : 'changeApproval'] = '待负责人审批';
  D1.state.signed = false;
  D1.state.signStatus = 'none';
  localStorage.removeItem('d1-esign-status');
  D1.toast('提交成功，工单已进入负责人审批');
  setTimeout(() => D1.go(isOpen ? 'mobile-open-approval' : 'mobile-change-approval'), 250);
};

/* 改动4：机构未开通 D1 时，BD 提交 D+1收费 前的一并开通确认弹窗 */
D1.showD1BundleModal = function () {
  D1.modal('是否一并开通D1', `<div class="modal-message"><div class="modal-message-icon">?</div><div><strong>该机构未开通D1，本次是否一并开通D1权限？</strong><p>点击「确认」后，机构签约完成时将同时勾选「D1结算收费」与「D1结算」权限，并完成自动配置。</p></div></div>`, '<button class="button button-secondary" data-action="close-modal">取消</button><button class="button button-primary" data-action="confirm-d1-bundle">确认</button>', 'modal-sm');
};
D1.showPendingOrder = function () {
  D1.modal('暂不能发起申请', `<div class="modal-message"><div class="modal-message-icon">!</div><div><strong>当前机构存在未完结的 D+1 工单</strong><p>产品开通工单正在等待负责人审批。为避免重复申请，请待当前工单完结后再发起。</p></div></div><div class="modal-detail"><div class="modal-detail-row"><span>工单类型</span><strong>产品开通</strong></div><div class="modal-detail-row"><span>当前状态</span><strong>待负责人审批</strong></div></div>`, `<button class="button button-secondary" data-action="close-modal">我知道了</button><button class="button button-primary" data-go="mobile-open-approval">查看当前工单</button>`, 'modal-sm');
};

D1.rejectApproval = function (kind) {
  D1.modal('驳回申请', `<div class="modal-message"><div class="modal-message-icon">!</div><div><strong>确认驳回本次${kind === 'open' ? '产品开通' : '费率变更'}申请？</strong><p>驳回后原生效配置不变，BD 可修改后重新提交。</p></div></div><div class="modal-field"><label class="required">驳回原因</label><textarea class="desktop-textarea" id="reject-reason" placeholder="请填写具体驳回原因">请补充低费率审批材料后重新提交。</textarea></div>`, `<button class="button button-secondary" data-action="close-modal">取消</button><button class="button button-danger" data-action="confirm-reject" data-kind="${kind}">确认驳回</button>`, 'modal-sm');
};

D1.approve = function (kind) {
  D1.state[kind === 'open' ? 'openApproval' : 'changeApproval'] = '待签约';
  D1.state.signType = kind;
  D1.toast('审批通过，工单已转入待签约');
  D1.render();
  setTimeout(() => D1.go('csp-sign'), 450);
  // 消息详情中的「点击查看」进入独立签约页
};

/* 进入封装层签约：按签约流水状态决定打开新链接/原链接，并展示确认弹窗 */
D1.openSignWindow = function () {
  const fresh = D1.state.signStatus === 'none' || D1.state.signStatus === 'failed' || !D1.state.signUrl;
  if (fresh) {
    D1.state.signAttempt += 1;
    D1.state.signUrl = `index-original.html#csp-esign?attempt=${D1.state.signAttempt}`;
    localStorage.removeItem('d1-esign-status');
  }
  D1.state.signStatus = 'signing';
  window.open(D1.state.signUrl, '_blank');
};

D1.startSign = function () {
  if (D1.state.signStatus === 'signed') return D1.go('csp-complete');
  if (D1.state.signType === 'change') {
    D1.modal('费率变更提醒', `<div class="modal-message"><div class="modal-message-icon">!</div><div><strong>下级机构与商户费率不会自动更新</strong><p>签约完成后，系统自动更新一级机构相关产品费率，其下级机构和商户的相关产品费率不会自动更新。若需更新，请人工手动处理。</p></div></div>`, `<button class="button button-secondary" data-action="close-modal">取消</button><button class="button button-primary" data-action="continue-sign">已知晓，继续签约</button>`);
  } else { D1.openSignWindow(); D1.showSignConfirm(); }
};

D1.showSignConfirm = function () {
  // 测试环境：无标题栏 + 右上角关闭 X，红色圆形感叹号图标提示 + 右下蓝色实心「已完成签约」按钮
  D1.modal(null, `<button class="modal-x" data-action="close-modal" aria-label="关闭">×</button><div class="sign-confirm-tip"><span class="sign-confirm-icon">!</span>请在新打开的页面中完成签约，并确认签约结果</div>`, `<button class="button button-primary" data-action="confirm-signed">已完成签约</button>`, 'modal-sign-confirm');
};

D1.viewAgreement = function (name = 'D1结算收费产品补充协议') {
  /* D1结算收费 协议按工单费率矩阵填充，与独立签约页共用 D1.d1FeeGroupTable，保证展示口径一致 */
  const feeTable = name.includes('D1') ? `<h4>费用约定</h4>${D1.d1FeeGroupTable(D1.currentFee())}<p>产品权限与手续费配置分别生效。</p>` : `<h4>费用约定</h4><p>具体收费方式、费率类型、签约费率、保底和封顶以本协议签署页所载信息为准。产品权限与手续费配置分别生效。</p>`;
  D1.modal(name, `<article class="agreement-document"><h2>${name}</h2><p>甲方：宁乡市云溪餐饮有限公司</p><p>乙方：随行付支付有限公司</p><h4>结算服务</h4><p>双方就 D1结算收费产品的开通、服务费率及相关服务事项达成本补充协议。结算时间为次自然日结算。</p>${feeTable}<h4>协议效力</h4><p>本协议经双方电子签署后生效，未尽事宜按双方已签署的基础合作协议执行。</p><div class="agreement-document-seal">电子签署<br>演示文件</div></article>`, `<button class="button button-secondary" data-action="close-modal">关闭</button><button class="button button-primary" data-action="download-agreement" data-name="${name}">下载协议</button>`, 'modal-lg');
};

D1.rateHistory = D1.rateHistory || function () {
  const fee = D1.currentFee();
  const matrix = D1.feeMatrix(fee);
  const rows = D1.RATE_METHODS.map(method => {
    const group = matrix[method];
    const rate = D1.matrixGroupText(group);
    return `<tr><td>2026-11-23 11:20</td><td>${method}</td><td>${rate}</td><td>${Number(group.min) > 0 ? D1.formatFeeNumber(group.min) : '--'}</td><td>${Number(group.max) > 0 ? D1.formatFeeNumber(group.max) : '--'}</td><td><span class="status-pill status-success">生效中</span></td></tr>`;
  }).join('');
  rows += `<tr><td>2026-10-18 09:30</td><td>笔笔收</td><td>0.38%</td><td>--</td><td>--</td><td><span class="status-pill status-neutral">已作废</span></td></tr>`;
  D1.modal('D1结算收费 历史配置记录', `<div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>生效时间</th><th>收费方式</th><th>签约费率</th><th>保底值</th><th>封顶值</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div><div class="table-footnote">${D1.icon('info')}历史记录仅用于查询，不允许修改或删除。</div>`, `<button class="button button-primary" data-action="close-modal">关闭</button>`, 'modal-lg');
};

D1.reviewDemo = function (action) {
  const fee = D1.state.open;
  const change = D1.state.change;
  const demos = {
    'demo-pending-order': D1.showPendingOrder,
    'demo-open-matrix': () => { D1.state.open.rateMatrix = { '笔笔收': { percentage: '0.38', fixed: '1.00', min: '0.10', max: '5.00' }, '节假日收': { percentage: '0.45', fixed: '1.20', min: '0.20', max: '6.00' } }; D1.render(); },
    'demo-open-zero': () => { D1.state.open.rateMatrix = D1.createOpenRateMatrix(); D1.state.open.material = false; D1.render(); },
    'demo-open-low-cost': () => { D1.state.open.rateMatrix = D1.createOpenRateMatrix(); D1.state.open.rateMatrix['笔笔收'].percentage = '0.10'; D1.render(); D1.toast('已填入低于代理成本的 0.10%，请点击提交查看校验', 'warning'); },
    'demo-low-redline': () => {
      D1.state.open.rateMatrix = D1.createOpenRateMatrix();
      D1.state.open.rateMatrix['笔笔收'].percentage = '0.22';
      D1.state.open.material = false;
      D1.state.products = [...new Set([...D1.state.products, 'D+1收费'])];
      D1.showRedlineSheet('D+1收费', 'open');
    },
    'demo-change-empty': () => { change.rateMatrix = D1.createOpenRateMatrix(); change.material = false; D1.render(); },
    'demo-limit-error': () => { change.rateMatrix = { '笔笔收': { percentage: '0.45', fixed: '0', min: '9.00', max: '8.00' }, '节假日收': { percentage: '0', fixed: '0', min: '0', max: '0' } }; change.material = true; D1.render(); D1.toast('已填入保底高于封顶的数据，请点击提交查看弹窗校验', 'warning'); },
    'demo-change-low-redline': () => {
      change.rateMatrix = { '笔笔收': { percentage: '0.22', fixed: '0', min: '0', max: '0' }, '节假日收': { percentage: '0', fixed: '0', min: '0', max: '0' } };
      change.material = false;
      D1.showRedlineSheet('D+1收费', 'change');
    },
    'approve-open': () => D1.approve('open'),
    'approve-change': () => D1.approve('change'),
    'reject-open': () => D1.rejectApproval('open'),
    'reject-change': () => D1.rejectApproval('change'),
    'demo-sign-open': () => { D1.state.signType = 'open'; D1.render(); D1.toast('已切换为产品开通签约'); },
    'demo-sign-change': () => { D1.state.signType = 'change'; D1.render(); D1.toast('已切换为费率变更签约'); },
    'go-mobile-change-entry': () => D1.go('mobile-change-entry'),
    'go-mobile-change': () => D1.go('mobile-change'),
    'go-omp-order': () => D1.go('omp-order'),
    'go-csp-archive': () => D1.go('csp-archive'),
    'demo-archive-batch': () => { D1.state.archiveMode = true; D1.render(); },
    'demo-archive-collapse': () => { D1.state.archiveCollapsed['补充协议'] = !D1.state.archiveCollapsed['补充协议']; D1.render(); },
    'demo-rate-history': () => D1.rateHistory(),
    'demo-omp-percent': () => { D1.render(); },
    'demo-config-fail': () => { D1.state.configFailed = true; D1.render(); D1.toast('已模拟机构成本配置失败', 'warning'); },
    'demo-config-retry': () => { D1.state.configFailed = false; D1.render(); D1.toast('失败配置项已重试成功'); },
    'demo-subrate-fill': () => {
      D1.state.subRateD1 = {
        settleTime: '次自然日结算',
        cost: { '笔笔收': { percentage: '0.38', fixed: '0.10', min: '0.01', max: '5.00' }, '节假日收': { percentage: '0.40', fixed: '0.20', min: '0.02', max: '6.00' } },
        limit: { '笔笔收': { percentage: '0.38', fixed: '0.10', min: '0.01', max: '5.00' }, '节假日收': { percentage: '0.40', fixed: '0.20', min: '0.02', max: '6.00' } }
      };
      D1.render();
    }
  };
  if (demos[action]) demos[action]();
};

D1.handleAction = function (action, el) {
  const kind = el.dataset.kind;
  const simple = {
    'close-modal': D1.closeModal,
    'standard-product': () => D1.toast('该入口为原系统既有功能，本次仅演示 D1结算收费流程'),
    'omp-detail': D1.ompDetail,
    'omp-query': () => D1.toast('查询条件已应用'),
    'save-settlement-permission': () => {
      const permission = D1.state.settlementPermission;
      if (!permission.d1) permission.d1Fee = false;
      D1.toast(`保存成功：D1${permission.d1 ? '已勾选' : '未勾选'}${permission.d1 ? `，D1结算收费${permission.d1Fee ? '已勾选' : '未勾选'}` : ''}`);
    },
    'omp-reset': () => {
      const filters = document.querySelector('.omp-filter-grid');
      if (!filters) return;
      filters.querySelectorAll('input').forEach((input, index) => { input.value = index === 0 ? '2025-04-20 ~ 2026-04-20' : ''; });
      filters.querySelectorAll('select').forEach(select => { select.selectedIndex = 0; });
      D1.toast('查询条件已重置');
    },
    'omp-export': () => D1.toast(`已生成${el.dataset.name || '导出文件'}，请在下载中心查看`),
    'close-order': () => D1.toast('工单已关闭，仅终止流程，不影响已生效配置'),
    'open-order': () => D1.go(el.dataset.orderType || 'mobile-open-approval'),
    'upload-agreement': () => D1.toast('上传协议为原系统既有功能，支持本次涉及的全部产品协议类型'),
    'submit-fee': () => D1.submitFee(kind),
    'start-change': () => { D1.state.changeEditing = true; D1.resetChangeFromEffective(); D1.render(); },
    'cancel-change': () => { D1.state.changeEditing = false; D1.resetChangeFromEffective(); D1.render(); },
    'save-draft': () => D1.toast('草稿已保存'),
    'upload-material': () => { D1.state[kind].material = true; D1.render(); D1.toast('审批材料已上传'); },
    'remove-material': () => { D1.state[kind].material = false; D1.render(); },
    'upload-pfee-material': () => {
      const name = el.dataset.name;
      const fee = name === 'D+1收费' ? D1.state[D1.state.redlineKind || 'open'] : D1.productFee(name);
      fee.material = true;
      D1.render();
      D1.toast('审批邮件截图已上传');
    },
    'remove-pfee-material': () => {
      const name = el.dataset.name;
      const fee = name === 'D+1收费' ? D1.state[D1.state.redlineKind || 'open'] : D1.productFee(name);
      fee.material = false;
      D1.render();
    },
    'redline-cancel': () => { D1.state.redlineFor = ''; D1.state.redlineKind = ''; D1.render(); },
    'redline-backdrop': () => {
      if (event.target !== el) return;
      D1.state.redlineFor = ''; D1.state.redlineKind = ''; D1.render();
    },
    'redline-confirm': () => {
      const name = el.dataset.name;
      const fee = name === 'D+1收费' ? D1.state[D1.state.redlineKind || 'open'] : D1.productFee(name);
      if (!fee.material) return D1.toast('请先上传审批邮件截图', 'error');
      const kind = D1.state.redlineKind;
      D1.state.redlineFor = '';
      D1.state.redlineKind = '';
      D1.submitFee(kind);
    },
    'approve': () => D1.approve(kind),
    'reject-approval': () => D1.rejectApproval(kind),
    'confirm-reject': () => { const reason = document.getElementById('reject-reason').value.trim(); if (!reason) return D1.toast('请填写驳回原因', 'error'); D1.state.rejectReason = reason; D1.state[kind === 'open' ? 'openApproval' : 'changeApproval'] = '审批驳回'; D1.closeModal(); D1.render(); D1.toast('申请已驳回', 'warning'); },
    'resubmit': () => D1.go(kind === 'open' ? 'mobile-open' : 'mobile-change'),
    'resubmit-change': () => { D1.state.changeApproval = '待负责人审批'; D1.state.rejectReason = ''; D1.render(); D1.toast('费率变更已重新提交，等待负责人审批'); },
    'go-sign': () => { D1.state.signType = kind; D1.go('csp-sign'); },
    'open-sign-entry': () => { if (D1.state.signed) D1.go('csp-complete'); else D1.go('csp-agreement'); },
    'start-sign': D1.startSign,
    'continue-sign': () => { D1.openSignWindow(); D1.showSignConfirm(); },
    'confirm-d1-bundle': () => { D1.closeModal(); D1.state.d1BundleOpen = true; D1.toast('已确认一并开通D1权限，机构签约完成后同时生效'); D1.finishFeeSubmit(D1.state.pendingFeeKind || 'open'); },
    'confirm-signed': () => {
      const status = localStorage.getItem('d1-esign-status');
      if (status === 'signed') {
        D1.state.signed = true;
        D1.state.signStatus = 'signed';
        localStorage.removeItem('d1-esign-status');
        if (D1.state.d1BundleOpen) {
          D1.state.orgD1Enabled = true;
          D1.state.settlementPermission = { d1: true, d1Fee: true };
          D1.toast('签约成功：D1结算收费 与 D1结算 权限已同时开通');
        }
        else D1.toast('签约结果查询成功');
        D1.go('csp-complete');
      } else if (status === 'failed') {
        D1.state.signStatus = 'failed';
        D1.toast('签约失败，已重新获取签约链接，请在新打开的页面中完成签约！', 'error');
        D1.openSignWindow();
      } else {
        D1.state.signStatus = 'signing';
        D1.toast('尚未完成签约，请在新打开的页面中完成签约！', 'error');
        window.open(D1.state.signUrl || 'index-original.html#csp-esign', '_blank');
      }
    },
    'esign-finish': () => { localStorage.setItem('d1-esign-status', 'signed'); D1.render(); D1.toast('签署完成，请回到原签约页点击「已完成签约」'); },
    'esign-fail': () => { localStorage.setItem('d1-esign-status', 'failed'); D1.render(); D1.toast('已模拟签约失败，请回到原签约页点击「已完成签约」', 'warning'); },
    'simulate-signing': () => D1.toast('尚未完成签约，请在新打开的页面中完成签约！', 'error'),
    'save-sign-later': () => { D1.closeModal(); D1.toast('签约任务已保留在消息中心'); },
    'view-agreement': () => D1.viewAgreement(el.dataset.name),
    'download-agreement': () => D1.toast(`已开始下载：${el.dataset.name || 'D1结算收费产品补充协议'}`),
    'archive-batch': () => { D1.state.archiveMode = true; D1.state.archiveSelected = []; D1.render(); },
    'archive-cancel': () => { D1.state.archiveMode = false; D1.state.archiveSelected = []; D1.render(); },
    'archive-download': () => { const count = D1.state.archiveSelected.length; if (!count) return; D1.state.archiveMode = false; D1.state.archiveSelected = []; D1.render(); D1.toast(`已开始下载 ${count} 份协议`); },
    'toggle-agreement-group': () => { const group = el.dataset.group; D1.state.archiveCollapsed[group] = !D1.state.archiveCollapsed[group]; D1.render(); },
    'rate-history': () => D1.rateHistory(),
    'refresh-config': () => D1.toast('配置结果已刷新'),
    'retry-config': () => { el.innerHTML = '<span class="loading-spinner"></span> 重试中'; el.disabled = true; setTimeout(() => { D1.state.configFailed = false; D1.render(); D1.toast('失败配置项重试成功，其余配置未重复执行'); }, 700); }
  };
  if (simple[action]) simple[action]();
  else D1.reviewDemo(action);
};

document.addEventListener('click', event => {
  const go = event.target.closest('[data-go]');
  if (go) { event.preventDefault(); D1.go(go.dataset.go); return; }
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'backdrop-close' && event.target !== el) return;
  if (action === 'backdrop-close') return D1.closeModal();
  D1.handleAction(action, el);
});

document.addEventListener('change', event => {
  const el = event.target;
  if (el.matches('[data-settlement-permission]')) {
    const permission = D1.state.settlementPermission;
    const key = el.dataset.settlementPermission;
    permission[key] = el.checked;
    if (key === 'd1') {
      if (!el.checked) permission.d1Fee = false;
      D1.render();
    }
    return;
  }
  if (el.matches('[data-product]')) {
    const name = el.dataset.product;
    D1.state.products = el.checked ? [...new Set([...D1.state.products, name])] : D1.state.products.filter(n => n !== name);
    D1.render();
    return;
  }
  if (el.matches('[data-fee-kind][data-fee-key]')) {
    const fee = D1.state[el.dataset.feeKind];
    const key = el.dataset.feeKey;
    if (key === 'chargeType') {
      /* 改动3：收费方式平铺单选；切换时重置费率类型与全部费率值 */
      fee.chargeType = el.value;
      fee.rateTypes = []; fee.rate = '0'; fee.fixedRate = '0'; fee.min = '0'; fee.max = '0'; fee.material = false;
      D1.render();
    } else if (key === 'rateType' && el.type === 'checkbox') {
      /* 改动2/3：费率类型平铺多选，固定值与百分比可同时设置；切换不清空另一类型已填值 */
      const types = D1.feeRateTypes(fee);
      fee.rateTypes = el.checked ? [...new Set([...types, el.value])] : types.filter(t => t !== el.value);
      D1.render();
    } else {
      fee[key] = el.value;
      if (el.tagName === 'SELECT') D1.render();
    }
  }
  if (el.matches('[data-pfee-name][data-pfee-key]')) {
    D1.productFee(el.dataset.pfeeName)[el.dataset.pfeeKey] = el.value;
    if (el.tagName === 'SELECT') D1.render();
  }
  if (el.matches('input[name="profitPolicy"]')) {
    D1.state.profitPolicy = el.value;
  }
  if (el.matches('[data-agreement-check]')) {
    const name = el.dataset.agreementCheck;
    D1.state.archiveSelected = el.checked ? [...new Set([...D1.state.archiveSelected, name])] : D1.state.archiveSelected.filter(n => n !== name);
    D1.render();
  }
  if (el.matches('[data-action="archive-select-all"]')) {
    const checks = [...document.querySelectorAll('[data-agreement-check]')].map(n => n.dataset.agreementCheck);
    D1.state.archiveSelected = el.checked ? [...new Set([...D1.state.archiveSelected, ...checks])] : D1.state.archiveSelected.filter(n => !checks.includes(n));
    D1.render();
  }
});

document.addEventListener('input', event => {
  const el = event.target;
  if (el.matches('input[data-fee-kind][data-fee-key]')) {
    D1.state[el.dataset.feeKind][el.dataset.feeKey] = el.value;
    if (el.dataset.feeKey === 'min' || el.dataset.feeKey === 'max') D1.updateLimitHint(el);
  }
  if (el.matches('input[data-open-rate-method][data-open-rate-key]')) {
    const rateKind = el.dataset.rateKind || 'open';
    D1.rateMatrixFor(rateKind)[el.dataset.openRateMethod][el.dataset.openRateKey] = el.value;
    D1.updateRateMatrixHint(el);
  }
  if (el.matches('input[data-pfee-name][data-pfee-key]')) D1.productFee(el.dataset.pfeeName)[el.dataset.pfeeKey] = el.value;
});

D1.updateRateMatrixHint = function (el) {
  const row = el.closest('.std-row');
  if (!row) return;
  const rateKind = el.dataset.rateKind || 'open';
  let message = D1.rateMatrixError(rateKind, el.dataset.openRateMethod, el.dataset.openRateKey);
  const key = el.dataset.openRateKey;
  if (!message && (key === 'min' || key === 'max') && D1.limitViolation(D1.rateMatrixFor(rateKind)[el.dataset.openRateMethod])) {
    message = key === 'min' ? '保底值需小于封顶值' : '封顶值需大于保底值';
  }
  row.classList.toggle('has-error', Boolean(message));
  const error = row.querySelector('.form-error');
  if (error) error.textContent = message;
};

/* 改动1：填写保底/封顶值时实时行内红字提示，直接改 DOM 避免重渲染丢失焦点 */
D1.updateLimitHint = function (el) {
  const fee = D1.state[el.dataset.feeKind];
  const row = el.closest('.std-row');
  if (!row) return;
  const err = row.querySelector('.form-error');
  const bad = D1.limitViolation(fee);
  const msg = bad ? (el.dataset.feeKey === 'min' ? '保底值需小于封顶值' : '封顶值需大于保底值') : '';
  row.classList.toggle('has-error', bad);
  if (err) err.textContent = msg;
};


document.getElementById('reset-demo').addEventListener('click', () => {
  const route = D1.state.route;
  Object.assign(D1.state, {
    products: ['D+1收费'],
    productFees: {},
    open: { settleTime: '次自然日结算', chargeType: '笔笔收', rateTypes: [], rate: '0', fixedRate: '0', min: '0', max: '0', material: false, rateMatrix: D1.createOpenRateMatrix() },
    change: { settleTime: '次自然日结算', chargeType: '笔笔收', rateTypes: ['百分比'], rate: '0.35', fixedRate: '0', min: '0', max: '0', material: false, rateMatrix: { '笔笔收': { percentage: '0.35', fixed: '0', min: '0', max: '0' }, '节假日收': { percentage: '0', fixed: '0', min: '0', max: '0' } } },
    orgD1Enabled: false, d1BundleOpen: false, pendingFeeKind: '',
    profitPolicy: 'none',
    settlementPermission: { d1: true, d1Fee: false },
    openApproval: '待负责人审批', changeApproval: '待负责人审批', signType: 'open', signed: false,
    signStatus: 'none', signUrl: '', signAttempt: 0,
    archiveMode: false, archiveSelected: [], archiveCollapsed: { '推广合作类协议': true, '其它类型': true }, configFailed: false, redlineFor: '', redlineKind: '', rejectReason: '', route
  });
  D1.closeModal(); D1.render(); D1.toast('演示数据已重置');
});

if (D1.reviewMode) {
  const toggleNotes = open => { document.body.classList.toggle('notes-open', open); document.getElementById('toggle-notes').setAttribute('aria-expanded', String(open)); };
  document.getElementById('toggle-notes').addEventListener('click', () => toggleNotes(!document.body.classList.contains('notes-open')));
  document.getElementById('close-notes').addEventListener('click', () => toggleNotes(false));
}

document.addEventListener('keydown', event => { if (event.key === 'Escape') D1.closeModal(); });
window.addEventListener('hashchange', () => {
  const route = location.hash.slice(1).split('?')[0];
  if (!D1.meta[route]) { D1.go('mobile-entry'); return; }
  if (route !== D1.state.route) { D1.state.route = route; D1.closeModal(); window.scrollTo({ top: 0 }); D1.render(); }
});
const initialRoute = location.hash.slice(1).split('?')[0];
if (D1.meta[initialRoute]) D1.state.route = initialRoute;
D1.render();
