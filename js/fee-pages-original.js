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
if (cspRouteGroup && !cspRouteGroup.items.some(item => item[0] === 'csp-sub-rate')) {
  cspRouteGroup.items.push(['csp-sub-rate', '下级费率设置', 'rate']);
}
const ompRouteGroup = D1.routes.find(group => group.items.some(item => item[0] === 'omp-list'));
const ompRateRoute = ompRouteGroup?.items.find(item => item[0] === 'omp-rate');
if (ompRateRoute) ompRateRoute[1] = '机构费率展示';

D1.meta['csp-sub-rate'] = {
  title: '下级费率设置', context: 'CSP · 机构管理 · 下级机构管理 · 下级费率设置',
  notes: ['按真实「下级机构管理」下级费率设置页复刻可编辑表格。', 'D1结算收费与产品开通字段一致：签约成本与商户签约下限两组均按费率(%/元)、保底服务费(元)、封顶服务费(元) 三列设置，共 16 个输入项；百分比与固定值共用「费率(%/元)」列，靠所在行区分。', 'D1结算收费不单列收费方式，按 D1结算收费笔笔收百分比、固定值、保底、封顶 与 D1结算收费节假日收百分比、固定值、保底、封顶 八行展示；每行 1 个产品类型单元格＋6 个费率单元格（签约成本 3 个、商户签约下限 3 个），其中只有所属计费项所在列可填，其余以 -- 占位。', '结算时间固定为次自然日结算；百分比费率、固定值费率默认 0，保底服务费、封顶服务费默认为空、非必填；百分比最多四位小数、其余最多两位小数，保底/封顶均非 0 时封顶值必须大于保底值。'],
  callout: '其他产品保持原有表格列，不适用固定值费率的字段以 -- 展示；D1结算收费不单列收费方式，产品类型直接命名为 D1结算收费（笔笔收）、D1结算收费（节假日收）两行。',
  demos: [['填入D1结算收费示例费率', 'demo-subrate-fill']]
};
D1.meta['csp-rates'] = {
  title: 'CSP 机构费率', context: 'CSP · 机构管理 · 本机构管理 · 机构费率',
  notes: ['按真实机构管理平台复刻外卡特殊费率、增值产品签约费率分组。', 'D1结算收费 的产品名称按「收费方式＋计费项」完整命名：笔笔收、节假日收各平铺百分比、固定值、保底、封顶四行，共 8 行。', '签约成本与商户签约下限两组均包含费率、保底服务费、封顶服务费三列；百分比费率与固定值费率合并到「费率」一列，按计费项所在行区分展示。每行只在对应用途列展示数值，其余列以 -- 占位。', '费率数值按单位展示，与 OMP 机构费率展示一致：百分比带 %，固定值与保底、封顶服务费带「元」，表头不再重复标注单位。', '签约完成且配置成功后读取生效值；未配置和未开通以 -- 展示。', '工单未填写保底值、封顶值时，保底服务费按 0 元、封顶服务费按 999999999 元展示。'],
  callout: 'D1结算收费以 D1结算收费笔笔收百分比、D1结算收费笔笔收固定值、D1结算收费笔笔收保底、D1结算收费笔笔收封顶 等完整名称展示，节假日收同理。',
  demos: [['查看历史配置', 'demo-rate-history'], ['填入费率示例', 'demo-rate-percent']]
};
D1.meta['omp-rate'] = {
  title: 'OMP 机构费率', context: 'OMP · 机构管理 · 合作机构管理 · 基础配置 · 费率信息',
  notes: ['按统一门户系统真实页面复刻增值产品费率表格。', 'D1结算收费 的产品名称按「收费方式＋计费项」完整命名：笔笔收、节假日收各四行（百分比、固定值、保底、封顶），共 8 行。', '表头按真实系统分「支付类型｜签约信息（费率）｜服务商可设定维度（下限、上限、客户端默认显示费率）」，与 CSP 机构费率展示同口径：百分比、固定值只在「费率」与「客户端默认显示费率」列展示数值，保底落「下限」列、封顶落「上限」列，其余列以 -- 占位。', '费率数值按单位展示：百分比费率带 %，固定值与保底、封顶金额带「元」，网络虚拟类商户费率同样带 %，未配置项以 -- 展示。', '签约费率与客户端默认显示费率取工单审核通过值；保底、封顶取工单审核通过值，工单未填写时保底按 0 元、封顶按 999999999 元展示。'],
  callout: '签约前保留原生效配置；配置失败不覆盖旧值，历史记录只读。',
  demos: [['模拟配置失败', 'demo-config-fail'], ['重试失败配置项', 'demo-config-retry']]
};

D1.state.rateUpdatedAt = D1.state.rateUpdatedAt || '2026-11-23 11:20:00';
D1.state.rateSections = D1.state.rateSections || { special: true, valueAdded: true };
D1.state.feeHistory = D1.state.feeHistory || [
  { ...D1.state.effective, time: '2026-11-23 11:20:00', status: '生效中' },
  { settleTime: '次自然日结算', rateMatrix: { '笔笔收': { percentage: '0.35', fixed: '0', min: '0.10', max: '5.00' }, '节假日收': { percentage: '0', fixed: '0', min: '0', max: '0' } }, time: '2026-10-18 09:30:00', status: '已作废' }
];

D1.rateNumber = value => D1.escape(D1.formatFeeNumber(value));
D1.rateMoney = value => Number(value) > 0 ? D1.rateNumber(value) : '--';
/* 工单未填写保底值、封顶值时，CSP 费率与 OMP 费率按下发默认值展示：保底 0、封顶 999999999 */
D1.DEFAULT_LIMIT_MIN = '0';
D1.DEFAULT_LIMIT_MAX = '999999999';
D1.limitNumber = (value, fallback) => D1.escape(D1.formatFeeNumber(value === '' || value === null || value === undefined ? fallback : value));
/* 矩阵口径：签约费率值组合百分比与固定值，全 0 组如实展示 0 */
D1.rateValue = (fee, kind = 'rate') => {
  if (!fee) return '--';
  const matrix = D1.feeMatrix(fee);
  const rows = D1.RATE_METHODS.map(method => `${method} ${D1.matrixGroupText(matrix[method])}`);
  return rows.join('；');
};
D1.rateValueFor = (matrix, method) => D1.matrixGroupText(matrix[method]);
D1.rateMode = fee => `${D1.RATE_METHODS.join('/')} · 次自然日结算`;

D1.applySignedConfiguration = function () {
  const source = D1.currentFee();
  const matrix = D1.cloneRateMatrix(D1.feeMatrix(source));
  D1.state.effective = { ...source, rateMatrix: matrix };
  D1.state.rateUpdatedAt = '2026-11-26 10:18:00';
  D1.state.feeHistory = [
    { ...D1.state.effective, time: D1.state.rateUpdatedAt, status: '生效中' },
    ...D1.state.feeHistory.map(item => ({ ...item, status: '已作废' }))
  ];
};

D1.rateHistory = function () {
  const rows = D1.state.feeHistory.flatMap(item => {
    const matrix = D1.feeMatrix(item);
    return D1.RATE_METHODS.map(method => {
      const group = matrix[method];
      return `<tr><td rowspan="${D1.RATE_METHODS.length === 2 && method === '笔笔收' ? 2 : 1}">${item.time}</td><td>${method}</td><td>${D1.matrixGroupText(group)}</td><td>${D1.limitNumber(group.min, D1.DEFAULT_LIMIT_MIN)}</td><td>${D1.limitNumber(group.max, D1.DEFAULT_LIMIT_MAX)}</td><td rowspan="${method === '笔笔收' ? 2 : 1}"><span class="status-pill ${item.status === '生效中' ? 'status-success' : 'status-neutral'}">${item.status}</span></td></tr>`;
    });
  }).join('');
  D1.modal('D1结算收费 历史配置记录', `<div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>生效时间</th><th>收费方式</th><th>签约费率</th><th>保底（元）</th><th>封顶（元）</th><th>状态</th></tr></thead><tbody>${rows}</tbody></table></div><div class="table-footnote">${D1.icon('info')}每次签约生效新增一条记录，原记录自动作废；历史记录仅可查询。</div>`, '<button class="button button-primary" data-action="close-modal">关闭</button>', 'modal-lg');
};

/* 商户签约下限：默认与机构签约成本一致，存在显式 limitMatrix 时以显式值为准 */
D1.feeLimitMatrix = function (fee) {
  return fee && fee.limitMatrix ? fee.limitMatrix : D1.feeMatrix(fee);
};

/* 机构费率展示：D1结算收费按「收费方式＋计费项」完整命名拆行——百分比、固定值、保底、封顶各占一行；
   百分比与固定值同落「费率」列，保底落「保底服务费」列、封顶落「封顶服务费」列；
   签约成本与商户签约下限两组分别取数，非本行计费项以 -- 占位 */
D1.cspD1RateRow = function () {
  const fee = D1.state.effective;
  const matrix = D1.feeMatrix(fee);
  const limit = D1.feeLimitMatrix(fee);
  const money = (group, key) => D1.limitNumber(group[key], key === 'min' ? D1.DEFAULT_LIMIT_MIN : D1.DEFAULT_LIMIT_MAX);
  const rows = [];
  D1.RATE_METHODS.forEach(method => {
    const group = matrix[method];
    const limitGroup = limit[method];
    rows.push(
      `<tr class="d1-rate-row"><td>D1结算收费${method}百分比</td><td>${D1.rateNumber(group.percentage)}%</td><td>--</td><td>--</td><td>${D1.rateNumber(limitGroup.percentage)}%</td><td>--</td><td>--</td></tr>`,
      `<tr class="d1-rate-row"><td>D1结算收费${method}固定值</td><td>${D1.rateNumber(group.fixed)}元</td><td>--</td><td>--</td><td>${D1.rateNumber(limitGroup.fixed)}元</td><td>--</td><td>--</td></tr>`,
      `<tr class="d1-rate-row"><td>D1结算收费${method}保底</td><td>--</td><td>${money(group, 'min')}元</td><td>--</td><td>--</td><td>${money(limitGroup, 'min')}元</td><td>--</td></tr>`,
      `<tr class="d1-rate-row"><td>D1结算收费${method}封顶</td><td>--</td><td>--</td><td>${money(group, 'max')}元</td><td>--</td><td>--</td><td>${money(limitGroup, 'max')}元</td></tr>`
    );
  });
  return rows.join('');
};

D1.renderCspRates = function () {
  const fee = D1.state.effective;
  const content = `<section class="csp-rate-section ${D1.state.rateSections.special ? 'collapsed' : ''}">
      <header><h2>外卡特殊费率</h2><button data-action="toggle-rate-section" data-section="special">${D1.state.rateSections.special ? '展示' : '收起'} ${D1.chev(!D1.state.rateSections.special)}</button></header>
      <div class="csp-rate-section-body"><div class="rate-empty">暂无外卡特殊费率</div></div>
    </section>
    <section class="csp-rate-section ${D1.state.rateSections.valueAdded ? '' : 'collapsed'}">
      <header><h2>增值产品签约费率</h2><button data-action="toggle-rate-section" data-section="valueAdded">${D1.state.rateSections.valueAdded ? '收起' : '展示'} ${D1.chev(!D1.state.rateSections.valueAdded)}</button></header>
      <div class="csp-rate-section-body"><div class="real-rate-table-wrap"><table class="real-rate-table csp-rate-table">
        <thead><tr><th rowspan="2" class="product-col">产品类型</th><th colspan="3">签约成本</th><th colspan="3"><span class="help-dot">1</span>商户签约下限</th></tr><tr><th>费率</th><th><span class="help-dot">2</span>保底服务费</th><th><span class="help-dot">3</span>封顶服务费</th><th>费率</th><th><span class="help-dot">2</span>保底服务费</th><th><span class="help-dot">3</span>封顶服务费</th></tr></thead>
        <tbody>
          <tr><td>订单分账服务费</td><td>0.10%</td><td>0.00元</td><td>99999.99元</td><td>0.10%</td><td>0.00元</td><td>99999.99元</td></tr>
          <tr><td>订单分账资金管理费</td><td>0.10%</td><td>--</td><td>--</td><td>0.10%</td><td>--</td><td>--</td></tr>
          <tr><td>余额分账服务费</td><td>0.00%</td><td>0.00元</td><td>0.00元</td><td>0.00%</td><td>0.00元</td><td>0.00元</td></tr>
          <tr><td>余额分账资金管理费</td><td>0.00%</td><td>--</td><td>--</td><td>0.00%</td><td>--</td><td>--</td></tr>
          <tr><td>提现--D0快捷到账</td><td>0.20%</td><td>0.00元</td><td>99999.00元</td><td>0.00%</td><td>0.00元</td><td>99999.00元</td></tr>
          <tr><td>提现--全部余额次日到账</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td></tr>
          <tr><td>提现--历史余额实时到账</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td><td>--</td></tr>
          <tr><td>D0自动定时到账</td><td>0.0215%</td><td>0.00元</td><td>--</td><td>0.00%</td><td>0.00元</td><td>--</td></tr>
          ${D1.cspD1RateRow()}
        </tbody></table></div>
        <div class="rate-table-footer"><span>生效时间：${D1.state.rateUpdatedAt}</span><button class="link" data-action="rate-history">查看 D1结算收费 历史配置</button></div>
      </div>
    </section>`;
  return D1.cspShell(content, { panel: false, activeNav: '账号管理' });
};

/* OMP 机构费率：与 CSP 机构费率展示同口径——D1结算收费按「收费方式＋计费项」完整命名拆行，
   每个计费项只在对应维度列展示数值（百分比/固定值落签约费率与客户端默认显示费率，保底落下限、封顶落上限），
   其余维度列以 -- 占位 */
D1.ompD1RateRows = function () {
  const fee = D1.state.effective;
  const matrix = D1.feeMatrix(fee);
  const rows = [];
  D1.RATE_METHODS.forEach(method => {
    const group = matrix[method];
    const percentage = `${D1.rateNumber(group.percentage)}%`;
    const fixed = `${D1.rateNumber(group.fixed)}元`;
    const min = `${D1.limitNumber(group.min, D1.DEFAULT_LIMIT_MIN)}元`;
    const max = `${D1.limitNumber(group.max, D1.DEFAULT_LIMIT_MAX)}元`;
    rows.push(
      `<tr class="d1-rate-row"><td>D1结算收费${method}百分比</td><td>${percentage}</td><td>--</td><td>--</td><td>${percentage}</td></tr>`,
      `<tr class="d1-rate-row"><td>D1结算收费${method}固定值</td><td>${fixed}</td><td>--</td><td>--</td><td>${fixed}</td></tr>`,
      `<tr class="d1-rate-row"><td>D1结算收费${method}保底</td><td>--</td><td>${min}</td><td>--</td><td>--</td></tr>`,
      `<tr class="d1-rate-row"><td>D1结算收费${method}封顶</td><td>--</td><td>--</td><td>${max}</td><td>--</td></tr>`
    );
  });
  return rows.join('');
};

D1.renderOmpRate = function () {
  const content = `<div class="omp-rate-backdrop"><section class="omp-rate-panel" aria-label="增值产品费率">
    <header class="omp-rate-panel-header"><h2>增值产品费率</h2><span>生效时间：${D1.state.rateUpdatedAt}</span></header>
    <div class="real-rate-table-wrap"><table class="real-rate-table omp-real-rate-table"><thead><tr><th rowspan="2" class="rate-group-col"></th><th rowspan="2" class="product-col">支付类型</th><th>签约信息</th><th colspan="3">服务商可设定维度</th></tr><tr><th>费率</th><th>下限</th><th>上限</th><th>客户端默认显示费率</th></tr></thead>
      <tbody><tr><td rowspan="21" class="rate-group-name">增值产品费率</td>
        <td>余额分账服务费率</td><td>0.10%</td><td>0.12%</td><td>1.00%</td><td>0.50%</td></tr>
        <tr><td>余额分账保底</td><td>0.13元</td><td>0.14元</td><td>2.22元</td><td>0.15元</td></tr>
        <tr><td>余额分账封顶</td><td>0.16元</td><td>0.17元</td><td>3.00元</td><td>0.18元</td></tr>
        <tr><td>订单分账服务费率</td><td>0.19%</td><td>0.56%</td><td>1.00%</td><td>1.00%</td></tr>
        <tr><td>订单分账保底</td><td>0.22元</td><td>0.20元</td><td>4.00元</td><td>0.24元</td></tr>
        <tr><td>订单分账封顶</td><td>0.25元</td><td>0.25元</td><td>5.00元</td><td>0.27元</td></tr>
        <tr><td>营销转费率</td><td>0.28%</td><td>0.29%</td><td>1.00%</td><td>0.30%</td></tr>
        <tr><td>营销转保底</td><td>0.31元</td><td>0.31元</td><td>6.00元</td><td>0.31元</td></tr>
        <tr><td>营销转封顶</td><td>0.34元</td><td>0.34元</td><td>7.00元</td><td>0.34元</td></tr>
        <tr><td>订单分账资金管理费</td><td>0.22%</td><td>0.22%</td><td>0.66%</td><td>0.22%</td></tr>
        <tr><td>余额分账资金管理费</td><td>0.33%</td><td>0.33%</td><td>0.88%</td><td>0.33%</td></tr>
        <tr><td>代付-按笔收费</td><td>0.50元</td><td>0.80元</td><td>9.00元</td><td>1.00元</td></tr>
        <tr><td>代付-按年收费</td><td>0.50元</td><td>0.00元</td><td>99999999.00元</td><td>0.00元</td></tr>
        ${D1.ompD1RateRows()}
      </tbody></table></div>
    <section class="omp-virtual-fee"><h3>网络虚拟类商户费率</h3><table class="real-rate-table omp-real-rate-table"><thead><tr><th rowspan="2" class="rate-group-col"></th><th rowspan="2" class="product-col">支付类型</th><th>签约信息</th><th colspan="3">服务商可设定维度</th></tr><tr><th>费率</th><th>下限</th><th>上限</th><th>客户端默认显示费率</th></tr></thead><tbody><tr><td rowspan="2" class="rate-group-name">二维码</td><td>抖音借记卡</td><td>0.23%</td><td>0.23%</td><td>1.00%</td><td>0.23%</td></tr><tr><td>抖音贷记卡</td><td>0.23%</td><td>0.23%</td><td>1.00%</td><td>0.23%</td></tr></tbody></table></section>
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
            <span class="d1-permission-cluster">${D1.permissionCheck('D1', permission.d1, 'd1', 'd1-parent-check')}${permission.d1 ? D1.permissionCheck('D1结算收费', permission.d1Fee, 'd1Fee', 'd1-fee-check') : ''}</span>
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

/* CSP 下级机构管理 · 下级费率设置：D1结算收费与产品开通、费率变更使用同一矩阵字段。
   签约成本、商户签约下限各有一份完整矩阵：笔笔收/节假日收 × 百分比/固定值/保底/封顶。 */
D1.createSubRateD1 = function () {
  return { settleTime: '次自然日结算', cost: D1.createOpenRateMatrix(), limit: D1.createOpenRateMatrix() };
};
D1.subRateD1 = function () {
  const current = D1.state.subRateD1;
  if (!current || !current.cost || !current.limit) {
    const next = D1.createSubRateD1();
    if (current) {
      ['cost', 'limit'].forEach(scope => {
        const prefix = scope === 'cost' ? 'cost' : 'limit';
        next[scope]['笔笔收'].percentage = current[`${prefix}Rate`] || '0';
        next[scope]['笔笔收'].min = current[`${prefix}Min`] ?? '';
        next[scope]['笔笔收'].max = current[`${prefix}Max`] ?? '';
      });
    }
    D1.state.subRateD1 = next;
  }
  return D1.state.subRateD1;
};
D1.SUB_RATE_SCOPES = [{ key: 'cost', label: '签约成本' }, { key: 'limit', label: '商户签约下限' }];
D1.subRateError = function (scope, method, key) {
  const value = String(D1.subRateD1()[scope][method][key] ?? '').trim();
  const label = { percentage: '百分比费率', fixed: '固定值费率', min: '保底服务费', max: '封顶服务费' }[key];
  if (value === '') return key === 'min' || key === 'max' ? '' : '请填写';
  const decimals = key === 'percentage' ? 4 : 2;
  if (!new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`).test(value)) return `${label}须不小于 0 且最多 ${decimals} 位小数`;
  if (key === 'percentage' && Number(value) > 100) return '百分比费率不能大于 100%';
  return '';
};
D1.subRateFieldError = function (scope, method, key) {
  const ownError = D1.subRateError(scope, method, key);
  if (ownError) return ownError;
  if (key !== 'min' && key !== 'max') return '';
  const group = D1.subRateD1()[scope][method];
  if (Number(group.max) === 0 && Number(group.min) > 0) return '封顶服务费为 0 时，保底服务费须为 0';
  if (D1.limitViolation(group)) return '封顶服务费需大于保底服务费';
  return '';
};
D1.refreshSubRateErrors = function () {
  document.querySelectorAll('input[data-subrate-scope][data-subrate-method][data-subrate-key]').forEach(input => {
    const error = D1.subRateFieldError(input.dataset.subrateScope, input.dataset.subrateMethod, input.dataset.subrateKey);
    input.classList.toggle('has-error', Boolean(error));
    input.title = error;
  });
};
D1.subRateValidation = function () {
  const errors = [];
  D1.SUB_RATE_SCOPES.forEach(scope => D1.OPEN_RATE_SCHEMA.groups.forEach(group => {
    group.fields.forEach(field => {
      const error = D1.subRateFieldError(scope.key, group.sub, field.key);
      if (error) errors.push(`${scope.label} · ${group.sub} ${field.label}：${error}`);
    });
  }));
  return errors;
};
D1.renderCspSubRate = function () {
  const f = D1.subRateD1();
  const input = (scope, method, key, label) => `<input class="sub-rate-input" data-subrate-scope="${scope}" data-subrate-method="${method}" data-subrate-key="${key}" aria-label="${D1.SUB_RATE_SCOPES.find(item => item.key === scope).label} ${method} ${label}" inputmode="decimal" value="${D1.escape(f[scope][method][key])}">`;
  const standardRow = (className, name, values) => `<tr${className ? ` class="${className}"` : ''}><td>${name}</td><td>${values[0]}</td><td>${values[1]}</td><td>${values[2]}</td><td>${values[3]}</td><td>${values[4]}</td><td>${values[5]}</td></tr>`;
  /* D1结算收费按「收费方式＋计费项」拆行：百分比、固定值共落「费率(%/元)」列，保底落保底服务费列、封顶落封顶服务费列；
     每行每组只放 1 个输入框，其余单元格以 -- 占位 */
  const D1_SUB_ROW_NAME = { percentage: '百分比', fixed: '固定值', min: '保底', max: '封顶' };
  const d1Cells = (scope, method, field) => {
    const slot = field.key === 'min' ? 1 : field.key === 'max' ? 2 : 0;
    return [0, 1, 2].map(index => index === slot ? `<td>${input(scope, method, field.key, field.label)}</td>` : '<td>--</td>').join('');
  };
  const d1Rows = D1.OPEN_RATE_SCHEMA.groups.flatMap(group => group.fields.map(field =>
    `<tr class="d1-rate-row sub-rate-d1-row" data-subrate-method-row="${group.sub}" data-subrate-key-row="${field.key}"><td>D1结算收费${group.sub}${D1_SUB_ROW_NAME[field.key]}</td>${D1.SUB_RATE_SCOPES.map(scope => d1Cells(scope.key, group.sub, field)).join('')}</tr>`
  )).join('');
  const content = `<section class="csp-rate-section">
      <div class="csp-rate-section-body"><div class="real-rate-table-wrap"><table class="real-rate-table csp-rate-table sub-rate-table">
        <thead><tr><th rowspan="2" class="product-col">产品类型</th><th colspan="3">签约成本</th><th colspan="3"><span class="help-dot">1</span>商户签约下限</th></tr><tr><th>费率(%/元)</th><th><span class="help-dot">2</span>保底服务费(元)</th><th><span class="help-dot">3</span>封顶服务费(元)</th><th>费率(%/元)</th><th><span class="help-dot">2</span>保底服务费(元)</th><th><span class="help-dot">3</span>封顶服务费(元)</th></tr></thead>
        <tbody>
          ${standardRow('', '订单分账服务费', ['0.9900', '0.12', '99999.99', '1.00', '0.12', '99999.99'])}
          ${standardRow('', '订单分账资金管理费', ['0.1000', '--', '--', '0.10', '--', '--'])}
          ${standardRow('row-highlight', '余额分账服务费', ['0.1000', '1.20', '1.00', '0.10', '1.20', '1.00'])}
          ${standardRow('', '余额分账资金管理费', ['0.1000', '--', '--', '0.10', '--', '--'])}
          ${standardRow('', '提现--D0快速到账', ['0.2000', '--', '--', '0.20', '--', '--'])}
          ${standardRow('', '提现--全部余额次日到账', ['--', '--', '--', '--', '--', '--'])}
          ${standardRow('', '提现--历史余额实时到账', ['--', '--', '--', '--', '--', '--'])}
          ${standardRow('', 'D0自动定时到账', ['0.0300', '0.00', '--', '0.04', '0.00', '--'])}
          ${d1Rows}
        </tbody></table></div>
        <div class="sub-rate-d1-legend"><span>D1结算收费：按「收费方式＋计费项」拆为八行，百分比与固定值同填「费率(%/元)」列，保底填保底服务费列、封顶填封顶服务费列</span><span>结算时间：${f.settleTime}</span></div>
        <div class="sub-rate-footer"><button class="button button-primary sub-rate-save" data-action="save-sub-rate">保 存</button></div>
      </div>
    </section>`;
  return D1.cspShell(content, { panel: false, activeNav: '账号管理', activeSide: '下级机构管理' });
};

D1.desktopRenderers['csp-sub-rate'] = D1.renderCspSubRate;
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
  if (el.dataset.action === 'demo-rate-percent') {
    D1.state.effective = { settleTime: '次自然日结算', rateMatrix: { '笔笔收': { percentage: '0.38', fixed: '0', min: '0.10', max: '5.00' }, '节假日收': { percentage: '0', fixed: '0', min: '0', max: '0' } } };
    D1.render();
  }
  if (el.id === 'reset-demo') setTimeout(() => {
    D1.state.effective = { settleTime: '次自然日结算', rateMatrix: { '笔笔收': { percentage: '0.38', fixed: '0', min: '0.10', max: '5.00' }, '节假日收': { percentage: '0', fixed: '0', min: '0', max: '0' } } };
    D1.state.feeHistory = [{ ...D1.state.effective, time: '2026-11-23 11:20:00', status: '生效中' }];
    D1.state.subRateD1 = D1.createSubRateD1();
    D1.render();
  }, 0);
  if (el.dataset.action === 'demo-subrate-fill') {
    D1.state.subRateD1 = {
      settleTime: '次自然日结算',
      cost: { '笔笔收': { percentage: '0.38', fixed: '0.10', min: '0.01', max: '5.00' }, '节假日收': { percentage: '0.40', fixed: '0.20', min: '0.02', max: '6.00' } },
      limit: { '笔笔收': { percentage: '0.38', fixed: '0.10', min: '0.01', max: '5.00' }, '节假日收': { percentage: '0.40', fixed: '0.20', min: '0.02', max: '6.00' } }
    };
    D1.render();
  }
  if (el.dataset.action === 'save-sub-rate') {
    const errors = D1.subRateValidation();
    if (errors.length) {
      D1.modal('请检查 D1结算收费 费率配置', `<div class="modal-message"><div class="modal-message-icon">!</div><div><strong>${errors[0]}</strong><p>请检查所有收费方式及签约成本、商户签约下限中的标红字段，修正后重新保存。</p></div></div>`, '<button class="button button-primary" data-action="close-modal">知道了</button>', 'modal-sm');
      return;
    }
    D1.toast('保存成功：下级费率设置已更新');
  }
});

document.addEventListener('input', event => {
  const el = event.target;
  if (el.matches('input[data-subrate-scope][data-subrate-method][data-subrate-key]')) {
    D1.subRateD1()[el.dataset.subrateScope][el.dataset.subrateMethod][el.dataset.subrateKey] = el.value;
    D1.refreshSubRateErrors();
  }
});
