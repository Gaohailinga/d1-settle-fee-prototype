window.D1 = window.D1 || {};

D1.renderNav = function () {
  const nav = document.getElementById('prototype-nav');
  nav.innerHTML = D1.routes.map(group => `<section class="nav-group"><div class="nav-group-title">${group.group}<span>${group.system}</span></div>${group.items.map(item => `<button class="nav-item ${D1.state.route === item[0] ? 'active' : ''}" data-go="${item[0]}">${D1.icon(item[2])}<span class="nav-item-label">${item[1]}</span>${item[0] === 'mobile-open' || item[0] === 'csp-sign' ? '<span class="nav-item-badge">核心</span>' : ''}</button>`).join('')}</section>`).join('');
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
  document.title = `${D1.meta[route].title}｜D1结算收费产品开通原型`;
  if (location.hash !== `#${route}`) history.replaceState(null, '', `#${route}`);
};

/* 费率变更预填：只读态与编辑态都带入机构当前生效配置（含保底/封顶、节假日收组），
   深拷贝矩阵，避免编辑时回写污染生效数据。 */
D1.resetChangeFromEffective = function () {
  const effective = D1.state.effective || {};
  const matrix = D1.feeMatrix(effective);
  const group = matrix[effective.chargeType] || {};
  D1.state.change = Object.assign({}, D1.state.change, {
    chargeType: effective.chargeType,
    rateTypes: [...(effective.rateTypes || [])],
    rate: group.percentage ?? effective.rate ?? '0',
    fixedRate: group.fixed ?? effective.fixedRate ?? '0',
    min: group.min ?? effective.min ?? '0',
    max: group.max ?? effective.max ?? '0',
    material: false,
    rateMatrix: JSON.parse(JSON.stringify(matrix))
  });
};

/* 驳回后保留本次申请数据进入编辑态；再次提交仍走正常变更校验，保底/封顶保持非必填。 */
D1.editRejectedChange = function () {
  D1.state.changeEditing = true;
  D1.state.route = 'mobile-change';
  D1.closeModal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  D1.render();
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

/* 通用费率校验：收费方式必填；收费时费率类型至少选一种（固定值/百分比可同时设置）；
   各类型费率值不可为 0 且百分比不可低于代理成本；保底/封顶允许 0（表示未设置），
   两个非零值同时填写时封顶值必须大于保底值 */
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
  if (!['不收费', '笔笔收', '节假日收'].includes(fee.chargeType)) error('charge', '请选择收费方式');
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

/* 产品开通填写页独立费率校验：全部平铺，0 表示不收费；保底/封顶非必填 */
D1.openRateMatrix = function () {
  const fee = D1.state.open;
  return fee.rateMatrix || (fee.rateMatrix = D1.createOpenRateMatrix());
};

D1.openRateError = function (method, key) {
  const group = D1.openRateMatrix()[method] || {};
  const value = String(group[key] ?? '').trim();
  const label = { percentage: '百分比费率', fixed: '固定值费率', min: '保底值', max: '封顶值' }[key] || '费率';
  if (value === '') return key === 'min' || key === 'max' ? '' : '请填写';
  const decimals = key === 'percentage' ? 4 : 2;
  if (!new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`).test(value)) return `${label}须不小于 0 且最多 ${decimals} 位小数`;
  const number = Number(value);
  if (key === 'percentage' && number > 100) return '百分比费率不能大于 100%';
  if (key === 'percentage' && number > 0 && number < 0.2) return '费率值低于成本，请核实后配置！';
  return '';
};

D1.openLimitViolation = function () {
  const matrix = D1.openRateMatrix();
  return Object.values(matrix).some(group => D1.limitViolation(group));
};

D1.openLowRateFields = function () {
  const matrix = D1.openRateMatrix();
  return Object.entries(matrix).flatMap(([method, group]) => {
    const number = Number(group.percentage);
    return number > 0 && number < 0.25
      ? [{ label: `${method} 百分比费率`, value: D1.formatFeeNumber(group.percentage) }]
      : [];
  });
};

D1.validateOpenFee = function () {
  let valid = true;
  document.querySelectorAll('[data-field^="open-"]').forEach(el => el.classList.remove('has-error'));
  ['笔笔收', '节假日收'].forEach(method => ['percentage', 'fixed', 'min', 'max'].forEach(key => {
    const message = D1.openRateError(method, key);
    if (!message) return;
    valid = false;
    const wrapper = document.querySelector(`[data-field="open-${method}-${key}"]`);
    if (wrapper) {
      wrapper.classList.add('has-error');
      const node = wrapper.querySelector('.form-error');
      if (node) node.textContent = message;
    }
  }));
  return valid;
};

/* 按各产品 schema 校验字段：必填、数值、小数位（% 4 位、元 2 位），允许 0 */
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
    /* 产品开通填写页：保底/封顶弹窗优先级最高；全部费率为 0 表示不收费，允许提交 */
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
    const d1 = D1.state.change;
    if (D1.limitViolation(d1)) return D1.showLimitModal();
    if (!D1.validateFee(kind)) return;
    const low = D1.feeRateTypes(D1.state.change).includes('百分比') && D1.state.change.rate && Number(D1.state.change.rate) < 0.25;
    if (low && !D1.state.change.material) return D1.showRedlineSheet('D+1收费', kind);
  }
  /* D1 未开通不再弹窗：勾选页已小字提示，提交直接登记一并开通，签约完成后同时勾选 D1 与 D1结算收费 权限 */
  if (kind === 'open' && D1.state.products.includes('D+1收费') && !D1.state.orgD1Enabled) {
    D1.state.d1BundleOpen = true;
  }
  D1.finishFeeSubmit(kind);
};

D1.finishFeeSubmit = function (kind) {
  const isOpen = kind === 'open';
  D1.state[isOpen ? 'openApproval' : 'changeApproval'] = '待负责人审批';
  D1.state.rejectReason = '';
  D1.toast('提交成功，工单已进入负责人审批');
  setTimeout(() => D1.go(isOpen ? 'mobile-open-approval' : 'mobile-change-approval'), 250);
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

D1.startSign = function () {
  if (D1.state.signed) { D1.toast('您已完成签约'); D1.go('csp-complete'); return; }
  if (D1.state.signStatus === 'signing') { D1.showSignConfirm(); return; }
  const isChangeSign = D1.state.route === 'csp-agreement-change' || D1.state.signType === 'change';
  if (isChangeSign) {
    D1.modal('费率变更提醒', `<div class="modal-message"><div class="modal-message-icon">!</div><div><strong>下级机构与商户费率不会自动更新</strong><p>签约完成后，系统自动更新一级机构相关产品费率，其下级机构和商户的相关产品费率不会自动更新。若需更新，请人工手动处理。</p></div></div>`, `<button class="button button-secondary" data-action="close-modal">取消</button><button class="button button-primary" data-action="continue-sign">已知晓，继续签约</button>`);
  } else D1.showSignConfirm();
};

D1.showSignConfirm = function () {
  // 测试环境：无标题栏 + 右上角关闭 X，红色圆形感叹号图标提示 + 右下蓝色实心「已完成签约」按钮
  D1.modal(null, `<button class="modal-x" data-action="close-modal" aria-label="关闭">×</button><div class="sign-confirm-tip"><span class="sign-confirm-icon">!</span>请在新打开的页面中完成签约，并确认签约结果</div>`, `<button class="button button-primary" data-action="confirm-signed">已完成签约</button>`, 'modal-sign-confirm');
};

D1.viewAgreement = function (name = 'D+1收费产品补充协议') {
  /* D+1 协议按工单费率组填充，与独立签约页共用 D1.d1FeeGroupTable，保证展示口径一致 */
  const feeTable = name.includes('D+1') ? `<h4>费用约定</h4>${D1.d1FeeGroupTable(D1.currentFee())}<p>产品权限与手续费配置分别生效。</p>` : `<h4>费用约定</h4><p>具体收费方式、费率类型、签约费率、保底和封顶以本协议签署页所载信息为准。产品权限与手续费配置分别生效。</p>`;
  D1.modal(name, `<article class="agreement-document"><h2>${name}</h2><p>甲方：宁乡市云溪餐饮有限公司</p><p>乙方：随行付支付有限公司</p><h4>结算服务</h4><p>双方就 D+1收费产品的开通、服务费率及相关服务事项达成本补充协议。结算时间为次自然日结算。</p>${feeTable}<h4>协议效力</h4><p>本协议经双方电子签署后生效，未尽事宜按双方已签署的基础合作协议执行。</p><div class="agreement-document-seal">电子签署<br>演示文件</div></article>`, `<button class="button button-secondary" data-action="close-modal">关闭</button><button class="button button-primary" data-action="download-agreement" data-name="${name}">下载协议</button>`, 'modal-lg');
};

D1.rateHistory = D1.rateHistory || function () {
  const fee = D1.currentFee();
  D1.modal('D+1 历史配置记录', `<div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>生效时间</th><th>收费方式</th><th>费率类型</th><th>签约费率</th><th>状态</th></tr></thead><tbody><tr><td>2026-11-23 11:20</td><td>${fee.chargeType}</td><td>${fee.rateType}</td><td>${D1.feeText(fee)}</td><td><span class="status-pill status-success">生效中</span></td></tr><tr><td>2026-10-18 09:30</td><td>笔笔收</td><td>百分比</td><td>0.38%</td><td><span class="status-pill status-neutral">已作废</span></td></tr></tbody></table></div><div class="table-footnote">${D1.icon('info')}历史记录仅用于查询，不允许修改或删除。</div>`, `<button class="button button-primary" data-action="close-modal">关闭</button>`, 'modal-lg');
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
    'demo-change-empty': () => { Object.assign(change, { chargeType: '不收费', rateTypes: [], rate: '0', fixedRate: '0', min: '0', max: '0' }); D1.render(); },
    'demo-limit-error': () => { Object.assign(change, { chargeType: '笔笔收', rateTypes: ['百分比'], rate: '0.45', fixedRate: '0', min: '9.00', max: '8.00', material: true }); D1.render(); D1.toast('已填入保底高于封顶的数据，请点击提交查看弹窗校验', 'warning'); },
    'demo-change-low-redline': () => {
      Object.assign(change, { chargeType: '笔笔收', rateTypes: ['百分比'], rate: '0.22', fixedRate: '0', material: false });
      D1.showRedlineSheet('D+1收费', 'change');
    },
    'approve-open': () => D1.approve('open'),
    'approve-change': () => D1.approve('change'),
    'reject-open': () => D1.rejectApproval('open'),
    'reject-change': () => D1.rejectApproval('change'),
    'demo-sign-open': () => { D1.state.signType = 'open'; D1.render(); D1.toast('已切换为产品开通签约'); },
    'demo-sign-change': () => {
      D1.state.signType = 'change';
      D1.state.effective = Object.assign({}, D1.state.effective, { rateMatrix: { '笔笔收': { percentage: '0.38', fixed: '0', min: '0.00', max: '0.00' }, '节假日收': { percentage: '0.40', fixed: '0.50', min: '0.00', max: '0.00' } } });
      D1.state.change = Object.assign({}, D1.state.change, { rateMatrix: { '笔笔收': { percentage: '0.32', fixed: '0', min: '0.10', max: '8888.88' }, '节假日收': { percentage: '0.36', fixed: '0.50', min: '0.10', max: '8888.88' } } });
      D1.go('csp-agreement-change');
      D1.toast('已进入费率信息变更签约确认页');
    },
    'go-mobile-change-entry': () => D1.go('mobile-change-entry'),
    'go-mobile-change': () => D1.go('mobile-change'),
    'go-omp-order': () => D1.go('omp-order'),
    'go-csp-archive': () => D1.go('csp-archive'),
    'demo-archive-batch': () => { D1.state.archiveMode = true; D1.render(); },
    'demo-archive-collapse': () => { D1.state.archiveCollapsed['补充协议'] = !D1.state.archiveCollapsed['补充协议']; D1.render(); },
    'demo-rate-history': () => D1.rateHistory(),
    'demo-omp-percent': () => { D1.render(); },
    'demo-config-fail': () => { D1.state.configFailed = true; D1.render(); D1.toast('已模拟机构成本配置失败', 'warning'); },
    'demo-config-retry': () => { D1.state.configFailed = false; D1.render(); D1.toast('失败配置项已重试成功'); }
  };
  if (demos[action]) demos[action]();
};

D1.handleAction = function (action, el) {
  const kind = el.dataset.kind;
  const simple = {
    'close-modal': D1.closeModal,
    'standard-product': () => D1.toast('该入口为原系统既有功能，本次仅演示 D+1收费流程'),
    'omp-detail': D1.ompDetail,
    'omp-query': () => D1.toast('查询条件已应用'),
    'save-settlement-permission': () => {
      const permission = D1.state.settlementPermission;
      if (!permission.d1) permission.d1Fee = false;
      D1.toast(`保存成功：D1${permission.d1 ? '已勾选' : '未勾选'}${permission.d1 ? `，D1结算手续费${permission.d1Fee ? '已勾选' : '未勾选'}` : ''}`);
    },
    'omp-reset': () => {
      const filters = document.querySelector('.omp-filter-grid');
      if (!filters) return;
      filters.querySelectorAll('input').forEach((input, index) => { input.value = index === 0 ? '2025-04-20 ~ 2026-04-20' : ''; });
      filters.querySelectorAll('select').forEach(select => { select.selectedIndex = 0; });
      D1.toast('查询条件已重置');
    },
    'omp-export': () => D1.toast(`已生成${el.dataset.name || '导出文件'}，请在下载中心查看`),
    'close-order': () => D1.toast('原系统关闭工单流程不在本次演示范围内'),
    'open-order': () => D1.go(el.dataset.orderType || 'mobile-open-approval'),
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
    'resubmit-change': D1.editRejectedChange,
    'go-sign': () => { D1.state.signType = kind; D1.go('csp-sign'); },
    'start-sign': D1.startSign,
    'continue-sign': () => { D1.state.signStatus = 'signing'; D1.showSignConfirm(); },
    'toggle-sign-fee-card': () => { const method = el.dataset.method; const collapsed = D1.state.signChangeCollapsed || {}; collapsed[method] = !collapsed[method]; D1.state.signChangeCollapsed = collapsed; D1.render(); },
    'confirm-signed': () => { D1.state.signed = true; D1.state.signStatus = 'signed'; if (D1.state.d1BundleOpen) { D1.state.orgD1Enabled = true; D1.state.settlementPermission = { d1: true, d1Fee: true }; D1.toast('签约成功：D1结算收费 与 D1结算 权限已同时开通'); } else D1.toast('签约结果查询成功'); D1.go('csp-complete'); },
    'simulate-signing': () => D1.toast('尚未完成签约，请在新打开的页面中完成签约！', 'error'),
    'save-sign-later': () => { D1.closeModal(); D1.toast('签约任务已保留在消息中心'); },
    'view-agreement': () => D1.viewAgreement(el.dataset.name),
    'download-agreement': () => D1.toast(`已开始下载：${el.dataset.name || 'D+1收费产品补充协议'}`),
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
      /* 收费方式平铺单选；费率变更页带入机构当前该收费方式的生效配置（含保底/封顶），
         该收费方式当前未配置时才按重置规则清空 */
      fee.chargeType = el.value;
      const effective = D1.state.effective || {};
      const effGroup = D1.feeMatrix(effective)[el.value] || {};
      const configured = ['percentage', 'fixed', 'min', 'max'].some(k => Number(effGroup[k]) > 0);
      if (el.dataset.feeKind === 'change' && configured) {
        fee.rateTypes = [];
        if (Number(effGroup.percentage) > 0) fee.rateTypes.push('百分比');
        if (Number(effGroup.fixed) > 0) fee.rateTypes.push('固定值');
        fee.rate = effGroup.percentage || '0';
        fee.fixedRate = effGroup.fixed || '0';
        fee.min = effGroup.min || '0';
        fee.max = effGroup.max || '0';
      } else {
        fee.rateTypes = []; fee.rate = '0'; fee.fixedRate = '0'; fee.min = '0'; fee.max = '0';
      }
      fee.material = false;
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
    D1.openRateMatrix()[el.dataset.openRateMethod][el.dataset.openRateKey] = el.value;
    D1.updateOpenRateHint(el);
  }
  if (el.matches('input[data-pfee-name][data-pfee-key]')) D1.productFee(el.dataset.pfeeName)[el.dataset.pfeeKey] = el.value;
});

D1.updateOpenRateHint = function (el) {
  const row = el.closest('.std-row');
  if (!row) return;
  let message = D1.openRateError(el.dataset.openRateMethod, el.dataset.openRateKey);
  const key = el.dataset.openRateKey;
  if (!message && (key === 'min' || key === 'max') && D1.limitViolation(D1.openRateMatrix()[el.dataset.openRateMethod])) {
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
    open: { settleTime: '次自然日结算', chargeType: '不收费', rateTypes: [], rate: '0', fixedRate: '0', min: '', max: '', material: false, rateMatrix: D1.createOpenRateMatrix() },
    change: { settleTime: '次自然日结算', chargeType: '笔笔收', rateTypes: ['百分比'], rate: '0.35', fixedRate: '0', min: '', max: '', material: false },
    orgD1Enabled: false, d1BundleOpen: false,
    profitPolicy: 'month1',
    settlementPermission: { d1: true, d1Fee: false },
    openApproval: '待负责人审批', changeApproval: '待负责人审批', signType: 'open', signed: false,
    signStatus: 'none', signChangeCollapsed: {},
    archiveMode: false, archiveSelected: [], archiveCollapsed: {}, configFailed: false, redlineFor: '', redlineKind: '', rejectReason: '', route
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
  const route = location.hash.slice(1);
  if (!D1.meta[route]) { D1.go('mobile-entry'); return; }
  if (route === 'mobile-change') { D1.state.changeEditing = false; D1.resetChangeFromEffective(); }
  if (route !== D1.state.route) { D1.state.route = route; D1.closeModal(); window.scrollTo({ top: 0 }); D1.render(); }
});
const initialRoute = location.hash.slice(1);
if (D1.meta[initialRoute]) D1.state.route = initialRoute;
if (D1.state.route === 'mobile-change') { D1.state.changeEditing = false; D1.resetChangeFromEffective(); }
D1.render();
