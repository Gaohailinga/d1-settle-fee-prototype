window.D1 = window.D1 || {};

/* 真实系统图标：内联 SVG，避免 unicode 符号在部分字体下渲染成方块乱码 */
const d1svg = (body, size = 16, sw = 1.7) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
D1.ico = {
  mail: d1svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>', 16),
  download: d1svg('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M4.5 20h15"/>', 16),
  logout: d1svg('<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="m10 8-4 4 4 4"/><path d="M6 12h9"/>', 15),
  export: d1svg('<path d="M12 14V4"/><path d="m8 7 4-3.5L16 7"/><path d="M5 13v6h14v-6"/>', 15),
  user: d1svg('<circle cx="12" cy="8.2" r="3.4"/><path d="M5 19.5c.6-3.6 3.4-5.3 7-5.3s6.4 1.7 7 5.3"/>', 13),
  org: d1svg('<rect x="4.5" y="4" width="15" height="16" rx="1.5"/><path d="M9.5 4v16M14.5 4v16M4.5 9.5h15M4.5 14.5h15"/>', 13),
  risk: d1svg('<path d="M12 3.5 19.5 6v6c0 4.6-3.2 7.6-7.5 8.7C7.7 19.6 4.5 16.6 4.5 12V6z"/>', 13),
  fund: d1svg('<circle cx="12" cy="12" r="8.5"/><path d="m8.5 7.5 3.5 4 3.5-4M12 11.5V17M9.3 13h5.4M9.3 15.3h5.4"/>', 13),
  trade: d1svg('<path d="M4.5 8.5h13"/><path d="m14.5 5.5 3 3-3 3"/><path d="M19.5 15.5h-13"/><path d="m9.5 12.5-3 3 3 3"/>', 13),
  bank: d1svg('<path d="m3.5 9 8.5-5 8.5 5"/><path d="M5.5 10.5V18M10 10.5V18M14 10.5V18M18.5 10.5V18M3 20h18"/>', 13),
  profit: d1svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12h8.5"/>', 13),
  product: d1svg('<rect x="4" y="7.5" width="16" height="12.5" rx="1.5"/><path d="M4 11.5h16M12 7.5V20M8 7.5V4.5h8v3"/>', 13),
  file: d1svg('<path d="M3.5 6.5h6l2 2.5h9V19h-17z"/>', 13),
  menu: d1svg('<path d="M4 6.5h16M4 12h16M4 17.5h16"/>', 14),
  back: d1svg('<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>', 13),
  plus: d1svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>', 13, 1.5),
  logoMark: '<svg class="csp-logo-svg" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="7" fill="#2f7bff"/><path d="M9 22V10l7 6 7-6v12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  avatar: '<svg class="csp-avatar-svg" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#e8eefc"/><circle cx="16" cy="12.5" r="5" fill="#8fa8d8"/><path d="M5.5 27.5c1.6-5.4 5.8-8 10.5-8s8.9 2.6 10.5 8" fill="#8fa8d8"/></svg>'
};
D1.chev = up => d1svg(up ? '<path d="m5 14.5 7-7 7 7"/>' : '<path d="m5 9.5 7 7 7-7"/>', 12, 2);

/* 两个费率入口同时进入原型导航与真实系统侧栏。
 * 按组内已有路由 key 定位分组，避免分组标题差异导致注入静默失败。 */
const cspRouteGroup = D1.routes.find(group => group.items.some(item => item[0] === 'csp-sign'));
if (cspRouteGroup && !cspRouteGroup.items.some(item => item[0] === 'csp-rates')) {
  cspRouteGroup.items.push(['csp-rates', '机构费率展示', 'rate']);
}
const ompRouteGroup = D1.routes.find(group => group.items.some(item => item[0] === 'omp-list'));
const ompRateRoute = ompRouteGroup?.items.find(item => item[0] === 'omp-rate');
if (ompRateRoute) ompRateRoute[1] = '机构费率展示';

D1.meta['csp-rates'] = {
  title: 'CSP 机构费率', context: 'CSP · 机构管理 · 本机构管理 · 机构费率',
  notes: ['按真实机构管理平台复刻外卡特殊费率、增值产品签约费率分组。', 'D+1 展示签约成本与商户签约下限，两组均包含费率、保底服务费、封顶服务费。', '签约完成且配置成功后读取生效值；不收费、未配置和未开通均不展示为 0。'],
  callout: 'D+1 结算费按费率类型展示百分比或元/笔；保底、封顶固定以元展示。',
  demos: [['查看历史配置', 'demo-rate-history'], ['切换不收费展示', 'demo-rate-no-charge'], ['恢复收费展示', 'demo-rate-percent']]
};
D1.meta['omp-rate'] = {
  title: 'OMP 机构费率', context: 'OMP · 机构管理 · 合作机构管理 · 基础配置 · 费率信息',
  notes: ['按统一门户系统真实页面复刻增值产品费率表格。', 'D+1 结算手续费、保底、封顶分别展示签约费率、服务商下限、上限与客户端默认显示费率。', '签约费率、服务商下限、客户端默认显示费率同取工单审核通过值；上限未配置以 -- 展示。'],
  callout: '签约前保留原生效配置；配置失败不覆盖旧值，历史记录只读。',
  demos: [['模拟配置失败', 'demo-config-fail'], ['重试失败配置项', 'demo-config-retry']]
};

D1.state.rateUpdatedAt = D1.state.rateUpdatedAt || '2026-11-23 11:20:00';
D1.state.rateSections = D1.state.rateSections || { special: true, valueAdded: true };
D1.state.feeHistory = D1.state.feeHistory || [
  { ...D1.state.effective, time: '2026-11-23 11:20:00', status: '生效中' },
  { settleTime: '次自然日结算', chargeType: '笔笔收', rateType: '百分比', rate: '0.35', min: '0.10', max: '5.00', time: '2026-10-18 09:30:00', status: '已作废' }
];

D1.rateNumber = value => D1.escape(D1.formatFeeNumber(value));
D1.rateMoney = value => Number(value) > 0 ? D1.rateNumber(value) : '--';
D1.rateValue = (fee, kind = 'rate') => {
  if (!fee || fee.chargeType === '不收费') return '--';
  if (kind !== 'rate') return D1.rateMoney(fee[kind]);
  const value = D1.rateNumber(fee.rate);
  return fee.rateType === '固定值' ? `${value}元/笔` : `${value}%`;
};
D1.rateUnit = fee => fee.rateType === '固定值' ? '元/笔' : '%';
D1.rateMode = fee => `${fee.chargeType} · ${fee.rateType || '未选择费率类型'} · 次自然日结算`;

D1.applySignedConfiguration = function () {
  const source = D1.currentFee();
  D1.state.effective = { ...source };
  D1.state.rateUpdatedAt = '2026-11-26 10:18:00';
  D1.state.feeHistory = [
    { ...source, time: D1.state.rateUpdatedAt, status: '生效中' },
    ...D1.state.feeHistory.map(item => ({ ...item, status: '已作废' }))
  ];
};

D1.rateHistory = function () {
  const rows = D1.state.feeHistory.map(item => `<tr><td>${item.time}</td><td>${item.chargeType}</td><td>${item.rateType || '--'}</td><td>${D1.rateValue(item)}</td><td>${D1.rateMoney(item.min)}</td><td>${D1.rateMoney(item.max)}</td><td><span class="status-pill ${item.status === '生效中' ? 'status-success' : 'status-neutral'}">${item.status}</span></td></tr>`).join('');
  D1.modal('D+1 历史配置记录', `<div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>生效时间</th><th>收费方式</th><th>费率类型</th><th>签约费率</th><th>保底（元）</th><th>封顶（元）</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div><div class="table-footnote">${D1.icon('info')}每次签约生效新增一条记录，原记录自动作废；历史记录仅可查询。</div>`, '<button class="button button-primary" data-action="close-modal">关闭</button>', 'modal-lg');
};

D1.cspD1RateRow = function () {
  const fee = D1.state.effective;
  if (fee.chargeType === '不收费') return `<tr class="d1-rate-row"><td><strong>D+1结算</strong><span class="rate-row-sub">次自然日结算 · 不收费</span></td><td colspan="3"><span class="no-charge-label">不收费</span></td><td colspan="3"><span class="no-charge-label">不收费</span></td></tr>`;
  const cells = ['rate', 'min', 'max'].map(kind => `<td>${D1.rateValue(fee, kind)}</td>`).join('');
  return `<tr class="d1-rate-row"><td><strong>D+1结算</strong><span class="rate-row-sub">${D1.rateMode(fee)}</span></td>${cells}${cells}</tr>`;
};

D1.renderCspRates = function () {
  const fee = D1.state.effective;
  const topNav = ['首页', '商户管理', '交易数据', '钱包管理', '分润管理', '风控管理', '产品中心', '账号管理', '···'];
  const left = ['进件费率模板管理', '功能配置', '下级机构管理', '推荐机构管理', '办公员管理', '业务员管理'];
  const content = `<section class="csp-rate-section ${D1.state.rateSections.special ? 'collapsed' : ''}">
      <header><h2>外卡特殊费率</h2><button data-action="toggle-rate-section" data-section="special">${D1.state.rateSections.special ? '展示' : '收起'} ${D1.chev(!D1.state.rateSections.special)}</button></header>
      <div class="csp-rate-section-body"><div class="rate-empty">暂无外卡特殊费率</div></div>
    </section>
    <section class="csp-rate-section ${D1.state.rateSections.valueAdded ? '' : 'collapsed'}">
      <header><h2>增值产品签约费率</h2><button data-action="toggle-rate-section" data-section="valueAdded">${D1.state.rateSections.valueAdded ? '收起' : '展示'} ${D1.chev(!D1.state.rateSections.valueAdded)}</button></header>
      <div class="csp-rate-section-body"><div class="real-rate-table-wrap"><table class="real-rate-table csp-rate-table">
        <thead><tr><th rowspan="2" class="product-col">产品类型</th><th colspan="3">签约成本</th><th colspan="3"><span class="help-dot">1</span>商户签约下限</th></tr><tr><th>费率(%)</th><th><span class="help-dot">2</span>保底服务费(元)</th><th><span class="help-dot">3</span>封顶服务费(元)</th><th>费率(%)</th><th><span class="help-dot">2</span>保底服务费(元)</th><th><span class="help-dot">3</span>封顶服务费(元)</th></tr></thead>
        <tbody>
          <tr><td>订单分账服务费</td><td>0.10</td><td>0.00</td><td>99999.99</td><td>0.10</td><td>0.00</td><td>99999.99</td></tr>
          <tr><td>订单分账资金管理费</td><td>0.10</td><td>--</td><td>--</td><td>0.10</td><td>--</td><td>--</td></tr>
          <tr><td>余额分账服务费</td><td>0.00</td><td>0.00</td><td>0.00</td><td>0.00</td><td>0.00</td><td>0.00</td></tr>
          <tr><td>余额分账资金管理费</td><td>0.00</td><td>--</td><td>--</td><td>0.00</td><td>--</td><td>--</td></tr>
          <tr><td>提现--D0快捷到账</td><td>0.20</td><td>0.00</td><td>99999.00</td><td>0.00</td><td>0.00</td><td>99999.00</td></tr>
          <tr><td>提现--全部余额次日到账</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td></tr>
          <tr><td>提现--历史余额实时到账</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td></tr>
          <tr><td>D0自动定时到账</td><td>0.0215</td><td>0.00</td><td>--</td><td>0.00</td><td>0.00</td><td>--</td></tr>
          ${D1.cspD1RateRow()}
        </tbody></table></div>
        <div class="rate-table-footer"><span>生效时间：${D1.state.rateUpdatedAt}</span><button class="link" data-action="rate-history">查看 D+1 历史配置</button></div>
      </div>
    </section>`;
  return `<section class="desktop-frame csp-frame csp-rates-frame" aria-label="CSP 机构费率">
    <header class="system-topbar csp-topbar"><div class="system-logo csp-logo">${D1.ico.logoMark}<span>机构管理平台</span></div><nav class="system-nav csp-nav">${topNav.map(n => `<span class="${n === '账号管理' ? 'active' : ''}">${n}</span>`).join('')}</nav><div class="system-user csp-user"><span class="csp-user-ico csp-mail-ico">${D1.ico.mail}</span><span class="csp-user-ico csp-download-ico">${D1.ico.download}</span><span class="csp-help">帮助中心</span><span class="csp-avatar">${D1.ico.avatar}</span><span class="csp-username">生产测试代理商111</span></div></header>
    <div class="system-workspace csp-rate-workspace"><aside class="system-sidebar csp-rate-sidebar"><div class="csp-collapse-label">${D1.ico.menu}<span>收起</span></div><div class="csp-side-parent">${D1.ico.org}<span>机构管理</span>${D1.chev(true)}</div><button class="csp-side-item active" data-go="csp-rates">${D1.ico.org}<span>本机构管理</span>${D1.ico.plus}</button>${left.map(n => `<div class="csp-side-item">${D1.ico.org}<span>${n}</span>${D1.ico.plus}</div>`).join('')}<div class="csp-side-parent">${D1.ico.org}<span>营销账户管理</span>${D1.chev(true)}</div><div class="csp-side-item">${D1.ico.org}<span>账户资金查询</span>${D1.ico.plus}</div></aside><main class="system-content csp-rate-content">${content}</main></div>
  </section>`;
};

D1.ompD1RateRows = function () {
  const fee = D1.state.effective;
  const noCharge = fee.chargeType === '不收费';
  const charge = noCharge ? '<span class="no-charge-label">不收费</span>' : D1.rateValue(fee);
  const items = [
    ['D+1结算手续费', charge, D1.rateMode(fee)],
    ['D+1结算保底', noCharge ? '--' : D1.rateMoney(fee.min) === '--' ? '--' : `${D1.rateMoney(fee.min)}元`, '保底服务费'],
    ['D+1结算封顶', noCharge ? '--' : D1.rateMoney(fee.max) === '--' ? '--' : `${D1.rateMoney(fee.max)}元`, '封顶服务费']
  ];
  return items.map(([name, value, sub], index) => `<tr class="d1-rate-row d1-sub-${index}"><td><strong>${name}</strong><span class="rate-row-sub">${sub}</span></td><td>${value}</td><td>${value}</td><td>--</td><td>${value}</td></tr>`).join('');
};

D1.renderOmpRate = function () {
  const content = `<div class="omp-rate-backdrop"><section class="omp-rate-panel" aria-label="增值产品费率">
    <header class="omp-rate-panel-header"><h2>增值产品费率</h2><span>生效时间：${D1.state.rateUpdatedAt}</span></header>
    <div class="real-rate-table-wrap"><table class="real-rate-table omp-real-rate-table"><thead><tr><th rowspan="2" class="rate-group-col"></th><th rowspan="2" class="product-col">产品名称</th><th rowspan="2">签约费率</th><th colspan="3">服务商可设定维度</th></tr><tr><th>下限</th><th>上限</th><th>客户端默认显示费率</th></tr></thead>
      <tbody><tr><td rowspan="16" class="rate-group-name">增值产品费率</td>
        <td>余额分账服务费率</td><td>0.1%</td><td>0.12%</td><td>1%</td><td>0.5%</td></tr>
        <tr><td>余额分账保底</td><td>0.13元</td><td>0.14元</td><td>2.22元</td><td>0.15元</td></tr>
        <tr><td>余额分账封顶</td><td>0.16元</td><td>0.17元</td><td>3元</td><td>0.18元</td></tr>
        <tr><td>订单分账服务费率</td><td>0.19%</td><td>0.555%</td><td>1%</td><td>1%</td></tr>
        <tr><td>订单分账保底</td><td>0.22元</td><td>0.2元</td><td>4元</td><td>0.24元</td></tr>
        <tr><td>订单分账封顶</td><td>0.25元</td><td>0.25元</td><td>5元</td><td>0.27元</td></tr>
        <tr><td>营销转费率</td><td>0.28%</td><td>0.29%</td><td>1%</td><td>0.3%</td></tr>
        <tr><td>营销转保底</td><td>0.31元</td><td>0.31元</td><td>6元</td><td>0.31元</td></tr>
        <tr><td>营销转封顶</td><td>0.34元</td><td>0.34元</td><td>7元</td><td>0.34元</td></tr>
        <tr><td>订单分账资金管理费</td><td>0.22%</td><td>0.22%</td><td>0.66%</td><td>0.22%</td></tr>
        <tr><td>余额分账资金管理费</td><td>0.33%</td><td>0.33%</td><td>0.88%</td><td>0.33%</td></tr>
        <tr><td>代付-按笔收费</td><td>0.5元</td><td>0.8元</td><td>9元</td><td>1元</td></tr>
        <tr><td>代付-按年收费</td><td>0.5元</td><td>0元</td><td>99999999元</td><td>0元</td></tr>
        ${D1.ompD1RateRows()}
      </tbody></table></div>
    <section class="omp-virtual-fee"><h3>网络虚拟类商户费率</h3><table class="real-rate-table"><thead><tr><th rowspan="2" class="rate-group-col"></th><th rowspan="2">支付类型</th><th>签约信息</th><th colspan="3">服务商可设定维度</th></tr><tr><th>费率</th><th>下限</th><th>上限</th><th>客户端默认显示费率</th></tr></thead><tbody><tr><td rowspan="2" class="rate-group-name">二维码</td><td>抖音借记卡</td><td>%</td><td>%</td><td>%</td><td>%</td></tr><tr><td>抖音贷记卡</td><td>%</td><td>%</td><td>%</td><td>%</td></tr></tbody></table></section>
    <footer class="omp-rate-panel-footer"><button class="button button-primary" data-action="edit-org-rate">编 辑</button><div class="omp-rate-meta"><button class="link" data-action="edit-org-rate">入网鉴权配置</button><button class="link" data-action="edit-org-rate">风控控制</button></div></footer>
  </section></div>`;
  return D1.ompShell('合作机构管理', content);
};

D1.permissionCheck = function (label, checked = false, key = '', extraClass = '') {
  return `<label class="org-permission-check ${extraClass}"><input type="checkbox" ${checked ? 'checked' : ''} ${key ? `data-settlement-permission="${key}"` : ''}><span class="org-checkmark" aria-hidden="true"></span><span>${label}</span></label>`;
};

D1.orgPermissionSelect = function (label, value, wide = false) {
  return `<label class="org-permission-field ${wide ? 'wide' : ''}"><span>${label}：</span><select><option>${value}</option></select></label>`;
};

D1.renderOmpPermission = function () {
  const permission = D1.state.settlementPermission || (D1.state.settlementPermission = { d1: true, d1Fee: false });
  const underlay = `<div class="org-list-underlay"><div class="org-list-filter"><span>机构名称：<i></i></span><span>机构号：<i></i></span><button>查 询</button></div><table><thead><tr><th>机构名称</th><th>机构号</th><th>机构类型</th><th>联系人</th><th>操作</th></tr></thead><tbody><tr><td>测试机构A</td><td>99751919</td><td>普通机构</td><td>测试人员</td><td>编辑　费率　删除</td></tr><tr><td>sxf代理商</td><td>10000011</td><td>科技公司</td><td>管理员</td><td>编辑　费率　删除</td></tr><tr><td>科技公司服务商</td><td>10000012</td><td>服务商</td><td>管理员</td><td>编辑　费率　删除</td></tr></tbody></table></div>`;
  const content = `<div class="org-permission-scene">${underlay}<div class="org-permission-mask"></div>
    <section class="org-permission-editor" aria-label="编辑机构结算权限">
      <div class="org-permission-editor-scroll">
        <div class="org-permission-top-fields">
          ${D1.orgPermissionSelect('是否允许划拨', '否')}
          ${D1.orgPermissionSelect('对账文件生成规则', '不生成对账文件', true)}
          ${D1.orgPermissionSelect('支持对账文件类型', '', true)}
          ${D1.orgPermissionSelect('结算异常商户短信触发规则', '不触发短信')}
          ${D1.orgPermissionSelect('允许增值产品费率低于机构费率', '不允许')}
        </div>
        <section class="org-permission-section"><h2>结算</h2><div class="org-permission-card">
          <div class="org-permission-row org-start-amount"><label>结算起始金额：</label><input value="0.05"><span>元</span></div>
          <div class="org-permission-row org-product-permissions"><label>结算产品权限：</label><div class="org-permission-options">
            ${D1.permissionCheck('TN', true)}
            <span class="d1-permission-cluster">${D1.permissionCheck('D1', permission.d1, 'd1', 'd1-parent-check')}${permission.d1 ? D1.permissionCheck('D1结算手续费', permission.d1Fee, 'd1Fee', 'd1-fee-check') : ''}</span>
            ${D1.permissionCheck('D0自动定时到账')}
            ${D1.permissionCheck('Em（关闭自动结算）', true)}
          </div></div>
          <div class="org-permission-row org-sub-permissions"><div class="org-permission-options">
            ${D1.permissionCheck('定时清算', true)}${D1.permissionCheck('分时结算', true)}${D1.permissionCheck('自定义附言', true)}
          </div><p>Em、定时清算、分时结算：仅控制接口请求权限</p></div>
          <div class="org-permission-row org-withdraw-permissions"><label>提现产品权限：</label><div class="org-permission-options">
            ${D1.permissionCheck('全部余额次日到账', true)}${D1.permissionCheck('D0快速到账', true)}${D1.permissionCheck('当日自动到账', true)}${D1.permissionCheck('历史余额实时到账', true)}${D1.permissionCheck('会生活提现权限', true)}
          </div></div>
        </div></section>
        <section class="org-permission-section org-other-functions"><h2>其他功能</h2><div class="org-permission-card">
          <div class="org-permission-row"><label>银行自收单进件：</label><div class="org-permission-options">${D1.permissionCheck('泸州银行', true)}${D1.permissionCheck('平安银行')}</div></div>
          <div class="org-permission-row"><label>外卡产品权限：</label><div class="org-permission-options">${D1.permissionCheck('VISA')}${D1.permissionCheck('运通')}${D1.permissionCheck('万事达')}${D1.permissionCheck('JCB')}</div></div>
          <div class="org-permission-row"><label>订购系统代金券：</label><div class="org-permission-options">${D1.permissionCheck('开通', true)}</div></div>
          <div class="org-permission-row"><label>营销券权限：</label><div class="org-permission-options">${D1.permissionCheck('机构出资券', true)}${D1.permissionCheck('商户出资券', true)}</div></div>
        </div></section>
      </div>
      <footer class="org-permission-footer"><button class="org-btn org-btn-cancel" data-go="omp-rate">取 消</button><button class="org-btn org-btn-save" data-action="save-settlement-permission">保 存</button></footer>
    </section>
  </div>`;
  return D1.ompShell('合作机构管理', content);
};

D1.desktopRenderers['csp-rates'] = D1.renderCspRates;
D1.desktopRenderers['omp-rate'] = D1.renderOmpRate;
D1.desktopRenderers['omp-permission'] = D1.renderOmpPermission;

document.addEventListener('click', event => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  if (el.dataset.action === 'toggle-rate-section') {
    const key = el.dataset.section;
    D1.state.rateSections[key] = !D1.state.rateSections[key];
    D1.render();
  }
  if (el.dataset.action === 'edit-org-rate') D1.toast('费率编辑沿用合作机构管理既有权限与流程');
  if (el.dataset.action === 'demo-rate-no-charge') {
    D1.state.effective = { ...D1.state.effective, chargeType: '不收费', rateType: '', rate: '0', min: '0', max: '0' };
    D1.render();
  }
  if (el.dataset.action === 'demo-rate-percent') {
    D1.state.effective = { settleTime: '次自然日结算', chargeType: '笔笔收', rateType: '百分比', rate: '0.38', min: '0.10', max: '5.00' };
    D1.render();
  }
  if (el.id === 'reset-demo') setTimeout(() => {
    D1.state.effective = { settleTime: '次自然日结算', chargeType: '笔笔收', rateType: '百分比', rate: '0.38', min: '0.10', max: '5.00' };
    D1.state.feeHistory = [{ ...D1.state.effective, time: '2026-11-23 11:20:00', status: '生效中' }];
    D1.render();
  }, 0);
});
