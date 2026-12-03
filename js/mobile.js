window.D1 = window.D1 || {};

/* 与原掌中宝一致：状态栏 + 机构名导航 + 内容 + 底部通栏按钮 */
D1.phone = function (title, body, footer = '', backRoute = 'mobile-entry') {
  return `<div class="mobile-canvas"><section class="phone ${footer ? '' : 'no-footer'}" aria-label="掌中宝 ${title}">
    <div class="phone-status"><span>2:06</span><div class="phone-status-icons"><span class="signal"><i></i><i></i><i></i><i></i></span><span>5G</span><span class="battery"></span></div></div>
    <header class="phone-nav"><button class="phone-back" data-go="${backRoute}" aria-label="返回">‹</button><h2>${title}</h2></header>
    <div class="phone-body">${body}</div>
    ${footer ? `<footer class="phone-footer">${footer}</footer>` : ''}
  </section></div>`;
};

D1.ORG = '生产测试代理商111';

/* 测试环境步骤条：BD提交 ——> 负责人审核 ——> 机构签约（CSP），当前节点青色加粗 */
D1.mobileSteps = function (active = 0) {
  const steps = ['BD提交', '负责人审核', '机构签约（CSP）'];
  const items = steps.map((t, i) => {
    const cls = i < active ? 'done' : i === active ? 'active' : '';
    const arr = i < steps.length - 1 ? `<i class="std-step-arr ${i < active ? 'done' : ''}"></i>` : '';
    return `<span class="std-step ${cls}">${t}</span>${arr}`;
  });
  return `<div class="std-steps">${items.join('')}</div>`;
};

/* 半角括号标签：测试环境为「订单支付费率 (%)」版式 */
D1.hw = label => label.replace(/（([^）]*)）/g, ' ($1)');

D1.band = function (title, extra = '') {
  return `<div class="std-band"><span class="t">${title}</span>${extra ? `<span class="extra">${extra}</span>` : ''}</div>`;
};

D1.row = function (label, control, opts = {}) {
  const errorHtml = opts.error === undefined ? '' : `<div class="form-error">${opts.error || ''}</div>`;
  return `<div class="std-row ${opts.cls || ''}" ${opts.field ? `data-field="${opts.field}"` : ''}><span class="lab ${opts.req ? 'req' : ''}">${label}</span><div class="ctl">${control}</div>${errorHtml}</div>`;
};

/* ============ 功能开通入口（原 004 页 + 新增 D+1 行） ============
   仅保留产品开通类入口；费率信息变更不在此页，从独立的「信息变更」页进入。 */
D1.renderMobileEntry = function () {
  const body = `<div class="std-entry-group">
      <button class="std-entry-row" data-go="mobile-open"><span class="t">产品开通</span><span class="d">外卡、翼支付、白条分期、订单支付、智慧营销、分账、银行账户（仅天阙非个代）</span><i class="arrow">›</i></button>
      <button class="std-entry-row" data-action="standard-product"><span class="t">D0产品开通</span><span class="d">D0提现-快速到账、D0自动-定时到账</span><i class="arrow">›</i></button>
      <button class="std-entry-row" data-action="standard-product"><span class="t">推荐权限开通</span><i class="arrow">›</i></button>
    </div>`;
  return D1.phone(D1.ORG, body, '', 'mobile-entry');
};

/* ============ 信息变更独立入口（对齐「费率变更入口.jpg」） ============
   工商信息变更、结算信息变更沿用原系统功能，仅费率信息变更进入本次 D+1 变更流程。 */
D1.renderMobileChangeEntry = function () {
  const body = `<div class="std-entry-group">
      <button class="std-entry-row" data-action="standard-product"><span class="t std-entry-title-ic">${D1.icon('biz-change', 'entry-ic')}工商信息变更</span><i class="arrow">›</i></button>
      <button class="std-entry-row" data-action="standard-product"><span class="t std-entry-title-ic">${D1.icon('settle-change', 'entry-ic')}结算信息变更</span><i class="arrow">›</i></button>
      <button class="std-entry-row" data-go="mobile-change"><span class="t std-entry-title-ic">${D1.icon('rate-change', 'entry-ic')}费率信息变更</span><i class="arrow">›</i></button>
    </div>`;
  return D1.phone(D1.ORG, body, '', 'mobile-entry');
};

/* ============ D+1收费费率表单（评审后：平铺展示 + 费率类型可同时设置） ============
   结算时间为枚举字段（下拉选项由 D1.SETTLE_TIME_OPTIONS 驱动），枚举值「次自然日结算」置灰不可选，下拉框置灰展示；
   收费方式平铺单选（不收费/笔笔收/节假日收），默认不收费；
   费率类型平铺多选（百分比/固定值可同时设置）；收费时展示费率值与保底/封顶，费率值默认填充 0，保底/封顶非必填、默认为空；
   保底/封顶非 0 时封顶值必须大于保底值：行内红字实时提示，提交时弹窗校验（优先级最高）。 */
D1.feeRows = function (kind) {
  const fee = D1.state[kind];
  const charging = fee.chargeType !== '不收费';
  const settleOptions = D1.SETTLE_TIME_OPTIONS.map(v => `<option disabled ${fee.settleTime === v ? 'selected' : ''}>${v}</option>`).join('');
  const chargeChips = ['不收费', '笔笔收', '节假日收'].map(v => `<label class="flat-chip ${fee.chargeType === v ? 'checked' : ''}"><input type="radio" name="${kind}-charge" data-fee-kind="${kind}" data-fee-key="chargeType" value="${v}" ${fee.chargeType === v ? 'checked' : ''}><span>${v}</span></label>`).join('');
  const typeChecks = ['百分比', '固定值'].map(v => `<label class="flat-chip flat-check ${D1.hasRateType(fee, v) ? 'checked' : ''}"><input type="checkbox" data-fee-kind="${kind}" data-fee-key="rateType" value="${v}" ${D1.hasRateType(fee, v) ? 'checked' : ''}><span>${v}</span></label>`).join('');
  const rateArea = `${D1.row('费率类型', `<div class="flat-chip-row">${typeChecks}</div>`, { req: true, field: `${kind}-type`, error: '' })}
    ${D1.hasRateType(fee, '百分比') ? D1.row('D+1收费（%）', `<input class="std-input" id="${kind}-rate" data-fee-kind="${kind}" data-fee-key="rate" inputmode="decimal" value="${D1.escape(fee.rate)}" placeholder="请输入">`, { req: true, field: `${kind}-rate`, error: '' }) : ''}
    ${D1.hasRateType(fee, '固定值') ? D1.row('D+1收费（元/笔）', `<input class="std-input" id="${kind}-fixed" data-fee-kind="${kind}" data-fee-key="fixedRate" inputmode="decimal" value="${D1.escape(fee.fixedRate)}" placeholder="请输入">`, { req: true, field: `${kind}-fixed`, error: '' }) : ''}
    ${D1.row('D+1收费保底值（元）', `<input class="std-input" id="${kind}-min" data-fee-kind="${kind}" data-fee-key="min" inputmode="decimal" value="${D1.escape(fee.min)}" placeholder="请输入">`, { field: `${kind}-min`, error: '' })}
    ${D1.row('D+1收费封顶值（元）', `<input class="std-input" id="${kind}-max" data-fee-kind="${kind}" data-fee-key="max" inputmode="decimal" value="${D1.escape(fee.max)}" placeholder="请输入">`, { field: `${kind}-max`, error: '' })}`;
  return `<div class="std-form" data-fee-form="${kind}">
    ${D1.row('结算时间', `<select class="std-select std-select-disabled" id="${kind}-settle-time" data-fee-kind="${kind}" data-fee-key="settleTime" aria-label="结算时间" disabled>${settleOptions}</select>`)}
    ${D1.row('收费方式', `<div class="flat-chip-row">${chargeChips}</div>`, { req: true, field: `${kind}-charge`, error: '' })}
    ${charging ? rateArea : ''}
  </div>`;
};

/* 按原图渲染某产品的开通费率表单：字段完全由 PRODUCT_SCHEMA 决定，单位并入标签（如 EDC（%）） */
D1.productFeeRows = function (name) {
  const fee = D1.productFee(name);
  const schema = D1.PRODUCT_SCHEMA[name];
  if (!schema) return '';
  const groupsHtml = schema.groups.map(g => {
    const rows = g.fields.map(f => D1.row(
      `${f.label}（${f.unit}）`,
      `<input class="std-input" data-pfee-name="${name}" data-pfee-key="${f.key}" inputmode="decimal" value="${D1.escape(fee[f.key] ?? '')}" placeholder="请输入">`,
      { req: true, field: `pf-${name}-${f.key}`, error: `请输入${f.label}` }
    )).join('');
    if (!g.sub) return rows;
    return `<div class="std-sub ${g.collapse ? 'std-sub-collapse' : ''}"><div class="std-sub-t">${g.sub}${g.collapse ? '<span class="std-sub-q" title="特殊行业费率说明">?</span>' : ''}</div>${rows}</div>`;
  }).join('');
  return `<div class="std-form" data-pfee-form="${name}">${groupsHtml}</div>`;
};

/* 低于红线审批邮件截图弹窗：1:1 对齐「费率信息变更低于红线补充审批截图页.jpg」——标题含“或者补充材料”、低于限制费率清单、“审批截图”上传区、红色注释与取消/上传并提交双按钮 */
D1.redlineSheet = function (name, lowFields) {
  const kind = D1.state.redlineKind || 'open';
  const fee = name === 'D+1收费' ? D1.state[kind] : D1.productFee(name);
  return `<div class="std-redline-mask" data-action="redline-backdrop">
    <div class="std-redline-sheet" role="alertdialog" aria-modal="true" aria-labelledby="redline-title">
      <h3 class="std-redline-title" id="redline-title">以下费率低于限制，请提供审批邮件截图或者补充材料</h3>
      <div class="std-redline-rates">${lowFields.map(f => `<div class="std-redline-rate"><span class="rl-lab">${f.label}</span><span class="rl-line"></span><span class="rl-val">${f.value}</span></div>`).join('')}</div>
      <div class="std-redline-upload">
        <div class="std-redline-upload-label">审批截图</div>
        ${fee.material
          ? `<div class="std-redline-file"><div class="std-redline-file-thumb"><span>已上传</span><strong>审批邮件截图</strong></div><button class="std-redline-file-name" data-action="remove-pfee-material" data-name="${name}" title="点击移除后重新上传">审批邮件截图.png <span>×</span></button></div>`
          : `<button class="std-redline-upbtn" data-action="upload-pfee-material" data-name="${name}" aria-label="点击上传审批邮件截图"><span class="plus">+</span><span>点击上传</span></button>`}
      </div>
      <div class="std-redline-note"><strong>注：</strong>最终风控人员审核通过后将发送系统消息至【合作机构管理平台】请提醒机构签署协议</div>
      <div class="std-redline-foot"><button class="std-redline-btn cancel" data-action="redline-cancel" data-name="${name}">取消</button><button class="std-redline-btn confirm" data-action="redline-confirm" data-name="${name}">上传并提交</button></div>
    </div>
  </div>`;
};

/* 费率信息变更编辑页：1:1 还原原始截图 017/018/019/020 版式。
   结构 = 分润处理要求*（单选）→ 签约费率横向 tab 滑块 → 已开通产品费率卡片（直接编辑，预填当前生效值）。
   与产品开通区分：无产品勾选网格、无"变更费率"二次进入按钮；D+1 卡片排最后。 */
D1.renderMobileChangeEdit = function () {
  const fee = D1.state.change;
  const policy = D1.state.profitPolicy || 'month1';
  const tabs = ['线下', '线上', '分账', '外卡', '翼支付', '白条分期', '活动费率', '指定/特殊行业', 'D0结算', '智慧营销', '订单支付', '银行账户', 'D+1收费'];
  const isD1Low = D1.state.redlineFor === 'D+1收费' && ['笔笔收', '节假日收'].includes(fee.chargeType) && fee.rate && Number(fee.rate) < 0.25;
  const d1Sheet = isD1Low ? D1.redlineSheet('D+1收费', [{ label: D1.d1RateLabel(fee), value: D1.formatFeeNumber(fee.rate) }]) : '';
  const body = `<div class="std-profit-block profit-policy-disabled">
      <div class="std-profit-label">分润处理要求<span class="req-star">*</span></div>
      <label class="std-radio"><input type="radio" name="profitPolicy" value="month1" disabled ${policy === 'month1' ? 'checked' : ''}><span class="std-radio-dot"></span>从本月1号开始按照新费率计算</label>
      <label class="std-radio"><input type="radio" name="profitPolicy" value="none" disabled ${policy === 'none' ? 'checked' : ''}><span class="std-radio-dot"></span>无需处理（从修改成功当日起生效）</label>
      <p class="std-profit-note">分账、结算相关产品不允许勾选分润处理要求</p>
    </div>
    ${D1.band('签约费率')}<div class="std-rate-tabs std-rate-tabs-scroll">${tabs.map(t => `<span class="${t === 'D+1收费' ? 'active' : ''}" data-tab-target="${t}">${t}</span>`).join('')}</div>
    ${D1.band('D+1收费')}${D1.feeRows('change')}${d1Sheet}`;
  const footer = `<button class="std-foot-btn secondary" data-go="mobile-change-entry">返回</button><button class="std-foot-btn primary" data-action="submit-fee" data-kind="change">提交</button>`;
  return D1.phone(D1.ORG, body, footer, 'mobile-change-entry');
};

/* 产品开通填写页 D1 收费：分组、行高、输入框样式完全复用其他产品开通的 std-sub/std-row/std-input */
D1.OPEN_RATE_SCHEMA = {
  groups: [
    { sub: '笔笔收', fields: [ { key: 'percentage', label: '百分比费率', unit: '%' }, { key: 'fixed', label: '固定值费率', unit: '元/笔' }, { key: 'min', label: '保底值', unit: '元' }, { key: 'max', label: '封顶值', unit: '元' } ] },
    { sub: '节假日收', fields: [ { key: 'percentage', label: '百分比费率', unit: '%' }, { key: 'fixed', label: '固定值费率', unit: '元/笔' }, { key: 'min', label: '保底值', unit: '元' }, { key: 'max', label: '封顶值', unit: '元' } ] }
  ]
};

D1.openFeeRows = function () {
  const matrix = D1.state.open.rateMatrix || (D1.state.open.rateMatrix = D1.createOpenRateMatrix());
  const settleOptions = D1.SETTLE_TIME_OPTIONS.map(v => `<option disabled selected>${v}</option>`).join('');
  const groupsHtml = D1.OPEN_RATE_SCHEMA.groups.map(g => {
    const rows = g.fields.map(f => {
      const error = D1.openRateError ? D1.openRateError(g.sub, f.key) : '';
      const input = `<input class="std-input" data-open-rate-method="${g.sub}" data-open-rate-key="${f.key}" inputmode="decimal" value="${D1.escape(matrix[g.sub][f.key])}" placeholder="请输入">`;
      return D1.row(`${f.label}（${f.unit}）`, input, { req: f.key !== 'min' && f.key !== 'max', field: `open-${g.sub}-${f.key}`, error });
    }).join('');
    return `<div class="std-sub"><div class="std-sub-t">${g.sub}</div>${rows}</div>`;
  }).join('');
  return `<div data-fee-form="open">
    <div class="std-form">${D1.row('结算时间', `<select class="std-select std-select-disabled" aria-label="结算时间" disabled>${settleOptions}</select>`)}</div>
    <div class="std-form">${groupsHtml}</div>
  </div>`;
};

D1.renderMobileForm = function (kind) {
  const isOpen = kind === 'open';
  if (!isOpen) return D1.renderMobileChangeEdit();
  const products = D1.PRODUCTS;
  const productCell = name => {
    const checked = D1.state.products.includes(name);
    /* D1 未开通不再弹窗：勾选 D1结算收费 后在产品下方小字提示，签约完成后同时勾选 D1 与 D1结算收费 权限 */
    const hint = name === 'D+1收费' && checked && !D1.state.orgD1Enabled
      ? '<span class="std-product-hint">该机构未开通D1结算，本次产品开通将同时开通D1结算</span>' : '';
    return `<div class="std-product-cell"><label class="std-product ${checked ? 'selected' : ''}"><input type="checkbox" data-product="${name}" ${checked ? 'checked' : ''}><span class="std-check"></span><span>${D1.productDisplayName(name)}</span></label>${hint}</div>`;
  };
  const productSection = `${D1.band('本次可申请开通产品', isOpen ? `已选 ${D1.state.products.length} 项` : '')}
    <div class="std-product-grid">${products.map(productCell).join('')}</div>`;
  /* 多选兼容：按 D1.PRODUCTS 固定顺序渲染选中产品的费率区（外卡→翼支付→…→D1） */
  const ordered = D1.PRODUCTS.filter(n => D1.state.products.includes(n));
  const feeSections = isOpen
    ? ordered.map(name => {
        if (name === 'D+1收费') {
          const lowFields = D1.openLowRateFields ? D1.openLowRateFields() : [];
          const isD1Low = D1.state.redlineFor === 'D+1收费' && lowFields.length > 0;
          const d1Sheet = isD1Low ? D1.redlineSheet('D+1收费', lowFields) : '';
          return `${D1.band(D1.productDisplayName(name))}${D1.openFeeRows()}${d1Sheet}`;
        }
        const schema = D1.PRODUCT_SCHEMA[name];
        const low = D1.state.redlineFor === name ? D1.lowRateFields(name) : [];
        const sheet = low.length ? D1.redlineSheet(name, low) : '';
        return `${D1.band(schema.band)}${D1.productFeeRows(name)}${sheet}`;
      }).join('')
    : `${D1.band('D+1收费')}${(() => {
        const fee = D1.state.change;
        const isD1Low = D1.state.redlineFor === 'D+1收费' && ['笔笔收', '节假日收'].includes(fee.chargeType) && fee.rate && Number(fee.rate) < 0.25;
        const d1Sheet = isD1Low ? D1.redlineSheet('D+1收费', [{ label: D1.d1RateLabel(fee), value: D1.formatFeeNumber(fee.rate) }]) : '';
        return `${D1.feeRows(kind)}${d1Sheet}`;
      })()}`;
  const body = `${D1.mobileSteps(0)}
    ${isOpen ? productSection : `${D1.band('签约费率')}<div class="std-rate-tabs"><span>线下</span><span>线上</span><span>分账</span><span>外卡</span><span>翼支付</span><span>白条分期</span><span>D0结算</span><span class="active">D+1收费</span></div>`}
    ${feeSections}`;
  const footer = `<button class="std-foot-btn secondary" ${isOpen ? 'data-go="mobile-entry"' : 'data-action="cancel-change"'}>返回</button><button class="std-foot-btn primary" data-action="submit-fee" data-kind="${kind}">提交</button>`;
  return D1.phone(D1.ORG, body, footer, isOpen ? 'mobile-entry' : 'mobile-change-entry');
};

/* ============ 工单管理（原 015 页版式） ============ */
D1.renderMobileWorkorders = function () {
  const tabs = ['全部', '机构入驻', '渠道号申请', '机构信息修改', '协议更新', '功能开通'];
  const st = D1.state;
  const rows = [
    { org: D1.ORG, kind: '开通', who: '若竹', status: st.openApproval, time: '2026-11-23 10:28:54', go: 'mobile-open-approval' },
    { org: D1.ORG, kind: '开通', who: '若竹', status: '待机构签约', time: '2026-11-23 11:06:32', go: 'csp-sign' },
    { org: D1.ORG, kind: '费率信息变更', who: '若竹', status: st.changeApproval, time: '2026-11-23 11:20:10', go: 'mobile-change-approval' }
  ];
  const body = `<div class="std-wo-tabs">${tabs.map((t, i) => `<button class="std-wo-tab ${i === 0 || t === '功能开通' ? '' : ''} ${t === '功能开通' ? 'active' : ''}">${t}</button>`).join('')}</div>
    ${rows.map(r => `<button class="std-wo-card" data-go="${r.go}"><div class="r1"><span class="org">${r.org}</span><span class="kind">${r.kind}</span><span>${r.who}</span></div><div class="r2"><span class="status ${r.status === '待签约' || r.status === '已完成' ? 'ok' : ''}">${r.status}</span><span class="time">${r.time}</span></div></button>`).join('')}
    <div class="std-wo-count">共3条</div>`;
  return D1.phone('工单管理', body, '', 'mobile-entry');
};

/* ============ 审批邮件截图附件展示（测试环境审核页版式） ============
   独立标签「审批邮件截图附件」+ 圆角图片缩略图，无边框卡片、无文件名行。
   未上传时不展示整个区块。 */
D1.materialBlock = function (f) {
  if (!f.material) return '';
  return `<div class="std-material"><div class="std-material-label">审批邮件截图附件</div>
    <div class="std-material-thumb" role="img" aria-label="审批邮件截图" title="审批邮件截图.png"></div></div>`;
};

/* 费率变更对比：同一费率上下两行，上行灰色「原费率」，下行橙色「修改后」。required 控制字段名红星，保底/封顶非必填不传。 */
D1.changeRateCompare = function (fieldName, label, oldValue, newValue, required) {
  return `<div class="change-compare-item">
    <div class="change-compare-name${required ? ' req' : ''}">${fieldName}</div>
    <div class="change-compare-values">
      <div class="change-compare-line"><span>${label}</span><span class="change-old">原费率： ${oldValue}</span></div>
      <div class="change-compare-line"><span>${label}</span><span class="change-new">修改后： ${newValue}</span></div>
    </div>
  </div>`;
};

/* D+1 费率变更详情：保留收费方式等必要配置，仅费率数值使用原页面上下行对比；费率类型可同时展示百分比与固定值。 */
D1.changeFeeDetail = function (oldFee, newFee) {
  const charging = ['笔笔收', '节假日收'].includes(newFee.chargeType);
  const oldCharging = ['笔笔收', '节假日收'].includes(oldFee.chargeType);
  const value = (fee, key) => {
    const raw = fee[key];
    return raw === '' || raw === null || raw === undefined ? '未配置' : (D1.formatFeeNumber(raw) || '0.00');
  };
  let comparison;
  if (!charging || !oldCharging) {
    comparison = D1.changeRateCompare('D+1收费手续费', '收费方式', oldFee.chargeType, newFee.chargeType, true);
  } else {
    const newTypes = D1.feeRateTypes(newFee);
    const oldTypes = D1.feeRateTypes(oldFee);
    comparison = '';
    if (newTypes.includes('百分比') || oldTypes.includes('百分比')) {
      comparison += D1.changeRateCompare('D+1收费手续费', 'D+1收费 (%)', value(oldFee, 'rate'), value(newFee, 'rate'), true);
      comparison += D1.changeRateCompare('D+1收费手续费', '保底值 (元)', value(oldFee, 'min'), value(newFee, 'min'));
      comparison += D1.changeRateCompare('D+1收费手续费', '封顶值 (元)', value(oldFee, 'max'), value(newFee, 'max'));
    }
    if (newTypes.includes('固定值') || oldTypes.includes('固定值')) {
      comparison += D1.changeRateCompare('D+1收费手续费', 'D+1收费 (元/笔)', value(oldFee, 'fixedRate'), value(newFee, 'fixedRate'), true);
    }
    const oldText = oldTypes.join('+'), newText = newTypes.join('+');
    if (oldText !== newText) comparison = `<div class="change-config-note">费率类型：${oldText || '未设置'} → ${newText || '未设置'}</div>${comparison}`;
  }
  return `${D1.band('D+1收费')}
    <div class="change-fee-meta">
      ${D1.row('结算时间', `<span class="val">${newFee.settleTime || '次自然日结算'}</span>`)}
      ${D1.row('收费方式', `<span class="val">${newFee.chargeType}</span>`)}
      ${charging && D1.feeRateTypes(newFee).length ? D1.row('费率类型', `<span class="val">${D1.feeRateTypes(newFee).join('+')}</span>`) : ''}
    </div>
    <div class="change-compare-list">${comparison}</div>
    ${D1.materialBlock(newFee)}`;
};

/* ============ 审批详情（原 013/016 页版式，底部 驳回 / 通过） ============ */
D1.renderMobileApproval = function (kind) {
  const isOpen = kind === 'open';
  const ordered = D1.PRODUCTS.filter(n => D1.state.products.includes(n));
  const fee = D1.state[kind];
  const status = D1.state[isOpen ? 'openApproval' : 'changeApproval'];
  const rejected = status === '审批驳回';
  const passed = status === '待签约' || status === '已完成';
  const feeText = D1.feeText(fee);
  const feeDetail = (name, f) => {
    const schema = D1.PRODUCT_SCHEMA[name];
    if (!schema) return '';
    const grouped = schema.groups.some(g => g.sub);
    let rows;
    if (grouped) {
      /* 银行账户：左侧银行名（必填星号）纵向居中，右侧逐行展示该行费率 */
      rows = schema.groups.map(g => `<div class="std-group"><div class="std-group-name req">${g.sub}</div><div class="std-group-body">${g.fields.map(fld => D1.row(
        `${fld.label} (${fld.unit})`,
        `<span class="val ${f[fld.key] ? '' : 'muted'}">${f[fld.key] ?? '未配置'}</span>`
      )).join('')}</div></div>`).join('');
    } else {
      rows = schema.groups.flatMap(g => g.fields.map(fld => D1.row(
        `${fld.label} (${fld.unit})`,
        `<span class="val ${f[fld.key] ? '' : 'muted'}">${f[fld.key] ?? '未配置'}</span>`,
        { req: true }
      ))).join('');
    }
    return `${D1.band(schema.band)}
    <div class="std-form">${rows}</div>
    ${D1.materialBlock(f)}`;
  };
  /* D+1 区块：产品开通页展示当前费率；费率变更页展示「变更前 → 变更后」对比卡片 */
  const d1FeeSection = isOpen ? `${D1.band('D+1收费')}
    <div class="std-form">
      ${D1.row('结算时间', '<span class="val">次自然日结算</span>')}
      ${D1.row('收费方式', `<span class="val">${fee.chargeType}</span>`)}
      ${D1.feeRateTypes(fee).length ? `${D1.row('费率类型', `<span class="val">${D1.feeRateTypes(fee).join('+')}</span>`)}
      ${D1.hasRateType(fee, '百分比') ? D1.row(D1.hw('D+1收费（%）'), `<span class="val">${D1.formatFeeNumber(fee.rate)}</span>`) : ''}
      ${D1.hasRateType(fee, '固定值') ? D1.row(D1.hw('D+1收费（元/笔）'), `<span class="val">${D1.formatFeeNumber(fee.fixedRate)}</span>`) : ''}
      ${D1.row(D1.hw('D+1收费保底值（元）'), `<span class="val">${fee.min || '未配置'}</span>`)}
      ${D1.row(D1.hw('D+1收费封顶值（元）'), `<span class="val">${fee.max || '未配置'}</span>`)}` : ''}
    </div>
    ${D1.materialBlock(fee)}` : D1.changeFeeDetail(D1.state.effective, fee);
  const body = `${isOpen ? D1.mobileSteps(passed ? 2 : 1) : ''}
    ${rejected && !isOpen ? `<div class="change-reject-banner">驳回原因： ${D1.state.rejectReason || '测试'}</div>` : rejected ? '<div class="std-tip">审批已驳回，请修改后重新提交。</div>' : passed ? '<div class="std-tip">审核通过，请通知机构在 CSP 完成签约。</div>' : ''}
    ${D1.band('机构信息')}
    <div class="std-form">
      ${D1.row('机构 ID', '<span class="val">99751919</span>')}
      ${D1.row('机构名称', `<span class="val">${D1.ORG}</span>`)}
      ${D1.row('申请类型', `<span class="val">${isOpen ? '产品开通' : '费率信息变更'}</span>`)}
      ${isOpen ? D1.row('本次开通产品', `<span class="val">${ordered.join('、')}</span>`) : D1.row('分润处理要求', `<span class="val">${D1.state.profitPolicy === 'none' ? '无需处理 (从修改成功当日起生效)' : '从本月1号开始按照新费率计算'}</span>`)}
    </div>
    ${!isOpen ? '<div class="change-section-caption">签约费率</div>' : ''}
    ${isOpen ? ordered.map(name => name === 'D+1收费' ? d1FeeSection : feeDetail(name, D1.productFee(name))).join('') : d1FeeSection}`;
  let footer = '';
  if (rejected && !isOpen) footer = `<div class="std-approve-foot change-detail-foot"><button class="std-foot-btn reject" data-go="mobile-workorders">返回</button><button class="std-foot-btn pass" data-action="resubmit-change" data-kind="change">修改并重新提交</button></div>`;
  else if (rejected) footer = `<div class="std-approve-foot"><button class="std-foot-btn pass" style="flex:1" data-action="resubmit" data-kind="${kind}">修改并重新提交</button></div>`;
  else if (passed) footer = `<div class="std-approve-foot"><button class="std-foot-btn pass" style="flex:1" data-action="go-sign" data-kind="${kind}">前往 CSP 签约</button></div>`;
  else footer = `<div class="std-approve-foot"><button class="std-foot-btn reject" style="flex:1" data-action="reject-approval" data-kind="${kind}">驳回</button><button class="std-foot-btn pass" style="flex:1" data-action="approve" data-kind="${kind}">通过</button></div>`;
  return D1.phone(D1.ORG, body, footer, 'mobile-workorders');
};

D1.mobileRenderers = {
  'mobile-entry': D1.renderMobileEntry,
  'mobile-open': () => D1.renderMobileForm('open'),
  'mobile-open-approval': () => D1.renderMobileApproval('open'),
  'mobile-change-entry': D1.renderMobileChangeEntry,
  'mobile-change': () => D1.renderMobileForm('change'),
  'mobile-change-approval': () => D1.renderMobileApproval('change'),
  'mobile-workorders': D1.renderMobileWorkorders
};
