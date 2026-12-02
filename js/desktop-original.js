window.D1 = window.D1 || {};

/* OMP 统一门户壳（原026） */
D1.ompShell = function (activeMenu, content) {
  const navItems = [['用户管理','user'],['机构管理','org'],['风控系统','risk'],['资金管理','fund'],['交易管理','trade'],['›',''],['机构管理','org'],['银行合作','bank'],['分润管理','profit'],['产品管理','product'],['档案系统','file']];
  const tabs = [['首页', 'standard-product'], ['工单管理', 'standard-product'], ['合作机构管理', 'omp-rate'], ['机构签约管理', 'omp-list']];
  const menus = ['合作机构管理', '机构账号管理', '销售渠道管理', '业务人员管理', '接口联调情况查询', '科技公司代理商参数', '科技公司服务商参数', '科技公司代理商运营中心参数', '随行付服务商参数', '随行付代理商运营中心参数', '科技公司个人代理商参数模板', '入网鉴权模板管理', '机构签约管理', '机构换签管理', '渠道号申请管理', '机构拿货借记管理'];
  return `<section class="desktop-frame omp-frame" aria-label="运营管理平台">
    <header class="system-topbar omp-topbar"><div class="system-logo omp-logo"><span>统一门户系统</span><small>当前内网</small></div><span class="omp-bar-ico">${D1.ico.menu}</span><span class="omp-bar-ico">${D1.ico.back}</span><nav class="system-nav omp-nav">${navItems.map(([n, ic], i) => n === '›' ? '<span class="omp-nav-sep">›</span>' : `<span class="${i === 1 ? 'active' : ''}">${ic ? D1.ico[ic] : ''}${n}</span>`).join('')}</nav><div class="system-user omp-user"><span class="omp-bar-ico">${D1.ico.export}</span><span class="user-avatar omp-avatar">${D1.ico.user}</span><span>P500009</span><span class="omp-logout">${D1.ico.logout}</span></div></header>
    <div class="system-tabs omp-tabs">${tabs.map(([t, go]) => `<button class="system-tab ${activeMenu === t ? 'active' : ''}" ${go === 'standard-product' ? 'data-action="standard-product"' : `data-go="${go}"`}>${t}<b>×</b></button>`).join('')}</div>
    <div class="system-workspace"><aside class="system-sidebar omp-sidebar"><div class="common-menu">常用菜单</div><div class="system-menu-title">机构管理 ${D1.chev(true)}</div>${menus.map(m => `<div class="system-submenu ${activeMenu === m ? 'active' : ''}" ${m === '机构签约管理' ? 'data-go="omp-list"' : m === '合作机构管理' ? 'data-go="omp-rate"' : 'data-action="standard-product"'}>${m}</div>`).join('')}</aside><main class="system-content">${content}</main></div>
  </section>`;
};

/* CSP 统一壳：全部页面固定顶栏 + 页签 + 左侧菜单，签约/归档内容用白色面板承载 */
D1.cspShell = function (content, options = {}) {
  const navItems = ['首页', '商户管理', '交易数据', '钱包管理', '分润管理', '风控管理', '产品中心', '账号管理', '···'];
  const activeNav = options.activeNav || '首页';
  const userName = options.username || '生产测试代理商111';
  const tabItems = options.tabs || [['首页', 'mobile-entry'], ['本机构管理', 'csp-rates']];
  const activeTab = options.activeTab || '本机构管理';
  const activeSide = options.activeSide || '本机构管理';
  const cspTop = `<header class="system-topbar csp-topbar"><div class="system-logo csp-logo">${D1.ico.logoMark}<span>机构管理平台</span></div><nav class="system-nav csp-nav">${navItems.map(n => `<span class="${n === activeNav ? 'active' : ''}">${n}</span>`).join('')}</nav><div class="system-user csp-user"><span class="csp-user-ico csp-mail-ico">${D1.ico.mail}</span><span class="csp-user-ico csp-download-ico">${D1.ico.download}</span><span class="csp-help">帮助中心</span><span class="csp-avatar">${D1.ico.avatar}</span><span class="csp-username">${userName}</span></div></header>`;
  const sideItems = ['本机构管理', '进件费率模板管理', '功能配置', '下级机构管理', '推荐机构管理', '办公员管理', '业务员管理'];
  const sidebar = `<div class="csp-collapse-label">${D1.ico.menu}<span>收起</span></div><div class="csp-side-parent">${D1.ico.org}<span>机构管理</span>${D1.chev(true)}</div>${sideItems.map(n => n === '本机构管理'
    ? `<button class="csp-side-item ${activeSide === n ? 'active' : ''}" data-go="csp-rates">${D1.ico.org}<span>${n}</span>${D1.ico.plus}</button>`
    : `<div class="csp-side-item ${activeSide === n ? 'active' : ''}">${D1.ico.org}<span>${n}</span>${D1.ico.plus}</div>`).join('')}<div class="csp-side-parent">${D1.ico.org}<span>营销账户管理</span>${D1.chev(true)}</div><div class="csp-side-item">${D1.ico.org}<span>账户资金查询</span>${D1.ico.plus}</div>`;
  const body = options.panel === false ? content : `<div class="csp-page ${options.panel || ''}">${content}</div>`;
  return `<section class="desktop-frame csp-frame csp-rates-frame" aria-label="机构管理平台">${cspTop}
    <div class="system-tabs csp-tabs">${tabItems.map(([t, go]) => `<button class="system-tab ${t === activeTab ? 'active' : ''}" ${go ? `data-go="${go}"` : ''}>${t}<b>×</b></button>`).join('')}</div>
    <div class="system-workspace csp-rate-workspace"><aside class="csp-rate-sidebar">${sidebar}</aside><main class="system-content csp-rate-content">${body}</main></div></section>`;
};

D1.openProducts = function () {
  return D1.PRODUCTS.filter(name => D1.state.products.includes(name));
};
D1.signProducts = function () {
  /* 开通/签约/OMP 工单统一以「D+1结算」为费率产品 key，与填写页勾选的「D+1收费」对应同一产品 */
  if (D1.state.signType === 'change') return ['D+1结算'];
  return D1.openProducts().map(name => name === 'D+1收费' ? 'D+1结算' : name);
};
D1.agreementName = function (name) {
  return { 'D+1结算': 'D1结算收费产品补充协议', '外卡': '国际银行卡收单服务协议', '翼支付': '补充协议-翼支付', '白条分期': '补充协议-京东白条', '订单支付': '补充协议-订单支付', '智慧营销': '补充协议-智慧营销', '分账': '补充协议-分账', '银行账户': '银行账户服务协议' }[name] || `${D1.productDisplayName(name)}服务协议`;
};
D1.rawValue = value => `${D1.escape(D1.formatFeeNumber(value))}`;
D1.pct = value => `${D1.escape(D1.formatFeeNumber(value))}%`;
D1.signTable = function (headers, rows, extraClass = '', colWidths = null) {
  const cell = c => typeof c === 'object' ? `<td rowspan="${c.rowSpan}">${c.text}</td>` : `<td>${c}</td>`;
  const headCell = h => typeof h === 'object' ? `<th colspan="${h.colSpan || 1}">${h.text}</th>` : `<th>${h}</th>`;
  const colgroup = colWidths ? `<colgroup>${colWidths.map(w => `<col style="width:${w}%">`).join('')}</colgroup>` : '';
  return `<table class="csp-sign-table ${extraClass}"${colWidths ? ' style="table-layout:fixed"' : ''}>${colgroup}<thead><tr>${headers.map(headCell).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(cell).join('')}</tr>`).join('')}</tbody></table>`;
};
/* D1结算收费 完整费率组：独立签约页与《D1结算收费产品补充协议》共用同一填充口径。
   与产品开通审批页一致：八项费率平铺展示，标签带收费方式前缀，0 值如实展示为 0。 */
D1.d1FeeGroupTable = function (fee) {
  const matrix = D1.feeMatrix(fee);
  const settleTime = fee.settleTime || '次自然日结算';
  const rows = [['结算时间', settleTime]];
  D1.OPEN_RATE_SCHEMA.groups.forEach(g => {
    g.fields.forEach(f => {
      rows.push([`${g.sub} ${f.label}（${f.unit}）`, D1.rawValue(matrix[g.sub][f.key]) || '0']);
    });
  });
  return D1.signTable(['费率项', '费率值'], rows, 'd1-flat-table', [60, 40]);
};
/* 费率信息变更签约确认：与产品开通的完整费率组不同，按「费率信息」分组卡片展示变更前后对比。
   仅展示本次发生变更的收费方式及费率项，未变更内容不展示；变更后列蓝色高亮，卡片支持收起/展开。 */
D1.d1ChangeDiffGroups = function () {
  const oldMatrix = D1.feeMatrix(D1.state.effective);
  const newMatrix = D1.feeMatrix(D1.state.change);
  return D1.OPEN_RATE_SCHEMA.groups.map(group => {
    const rows = group.fields.map(field => {
      const before = D1.formatFeeNumber(oldMatrix[group.sub][field.key]) || '0.00';
      const after = D1.formatFeeNumber(newMatrix[group.sub][field.key]) || '0.00';
      return { label: field.label, unit: field.unit, before, after };
    }).filter(row => row.before !== row.after);
    return { method: group.sub, rows };
  }).filter(group => group.rows.length);
};
D1.d1ChangeSignSection = function () {
  const groups = D1.d1ChangeDiffGroups();
  const collapsed = D1.state.signChangeCollapsed || {};
  const cards = groups.map(group => {
    const isCollapsed = !!collapsed[group.method];
    const body = group.rows.map((row, index) => `<tr>${index === 0 ? `<td rowspan="${group.rows.length}">D1结算收费</td>` : ''}<td>${row.label}</td><td>${row.before}${row.unit}</td><td class="sign-change-new">${row.after}${row.unit}</td></tr>`).join('');
    const title = group.method === '节假日收' ? '节假日' : group.method;
    return `<section class="sign-fee-card${isCollapsed ? ' collapsed' : ''}" data-sign-product="D+1结算">
      <header class="sign-fee-card-head" data-action="toggle-sign-fee-card" data-method="${group.method}"><strong>${title}</strong><span class="sign-fee-toggle">${isCollapsed ? '展开' : '收起'}<span class="sign-fee-chev">${isCollapsed ? '▾' : '▴'}</span></span></header>
      <div class="sign-fee-card-body"><table class="sign-change-table"><colgroup><col style="width:24%"><col style="width:26%"><col style="width:25%"><col style="width:25%"></colgroup><thead><tr><th>产品类型</th><th>费率项</th><th>变更前</th><th>变更后</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
  }).join('');
  return `<div class="sign-fee-section"><h4 class="sign-fee-title">费率信息</h4><p class="sign-fee-sub">仅展示本次发生变更的产品类型及费率项，未变更内容不展示</p>${cards || '<p class="sign-change-empty">本次费率信息无变更</p>'}</div>`;
};
D1.productSignSection = function (name, kind = D1.state.signType) {
  const fee = name === 'D+1结算' ? (kind === 'change' ? D1.state.change : D1.state.open) : D1.productFee(name);
  const section = (label, tables, tags = '') => `<div class="csp-sign-block-item" data-sign-product="${name}" ${tags}><div class="csp-sign-label">${label}</div>${tables}</div>`;
  if (name === 'D+1结算') {
    return section('D1结算收费产品', D1.d1FeeGroupTable(fee));
  }
  if (name === '外卡') {
    const schema = D1.PRODUCT_SCHEMA['外卡'];
    const rows = [];
    schema.groups.filter(g => !g.collapse).forEach(g => {
      const brand = g.sub || 'AE';
      g.fields.forEach((f, i) => {
        const row = [];
        if (i === 0) row.push({ text: brand, rowSpan: g.fields.length });
        row.push(f.label, D1.rawValue(fee[f.key]));
        rows.push(row);
      });
    });
    const standard = D1.signTable(['', '费率类型', '变更后费率 (%)'], rows);
    const specialGroup = schema.groups.find(g => g.collapse);
    const specialRows = specialGroup.fields.map(f => [f.label, D1.rawValue(fee[f.key])]);
    const special = D1.signTable(['特殊行业费率类型', '变更后费率 (%)'], specialRows, 'csp-sign-subtable');
    return section('外卡产品', standard + special);
  }
  if (name === '分账') {
    const rows = [
      ['余额分账服务费', D1.rawValue(fee.balSplit), D1.rawValue(fee.balSplitMin), D1.rawValue(fee.balSplitMgr)],
      ['订单分账服务费', D1.rawValue(fee.orderSplit), D1.rawValue(fee.orderSplitMin), D1.rawValue(fee.orderSplitMgr)]
    ];
    return section('分账产品', D1.signTable(['费率类型', '变更后服务费（%）', '变更后服务费保底值（元）', '变更后资金管理费（%）'], rows));
  }
  if (name === '银行账户') {
    const schema = D1.PRODUCT_SCHEMA['银行账户'];
    const rows = [];
    schema.groups.forEach(g => {
      const bank = g.sub === '中信' ? '中信银行' : '网商银行';
      g.fields.forEach((f, i) => {
        const row = [];
        if (i === 0) row.push({ text: bank, rowSpan: g.fields.length });
        row.push(f.label, D1.rawValue(fee[f.key]));
        rows.push(row);
      });
    });
    return section('银行账户', D1.signTable([{ text: '费率类型', colSpan: 2 }, '变更后费率（%）'], rows, '', [21.65, 41.03, 37.32]));
  }
  const schema = D1.PRODUCT_SCHEMA[name];
  const rows = schema.groups.flatMap(g => g.fields.map(f => [g.sub ? `${g.sub} ${f.label}` : f.label, D1.rawValue(fee[f.key])]));
  return section(name, D1.signTable(['费率类型', '变更后费率 (%)'], rows));
};
D1.paymentSignSection = function (names, kind = D1.state.signType) {
  const rows = [];
  if (names.includes('翼支付')) { const f = D1.productFee('翼支付'); rows.push(['翼支付', '/', D1.pct(f.debit), '/', D1.pct(f.credit)]); }
  if (names.includes('白条分期')) rows.push(['京东白条分期', '/', '', '/', D1.pct(D1.productFee('白条分期').baitiao)]);
  if (names.includes('订单支付')) rows.push(['订单支付', '', D1.pct(D1.productFee('订单支付').order), '/', '/']);
  if (names.includes('智慧营销')) { const f = D1.productFee('智慧营销'); rows.push(['智慧营销', '', D1.pct(f.marketing), '', D1.pct(f.marketing)]); }
  const table = D1.signTable(['支付类型', '费率模式', '借记卡', '借记卡封顶', '贷记卡'], rows, '', [21.2, 20.44, 16.88, 24.45, 17.03]);
  return `<div class="csp-sign-block-item" data-sign-product="支付产品" data-sign-products="${names.join(',')}"><div class="csp-sign-label">支付产品</div>${table}</div>`;
};
D1.signProductSections = function (names = D1.signProducts(), kind = D1.state.signType) {
  const blocks = [];
  if (names.includes('外卡')) blocks.push(D1.productSignSection('外卡', kind));
  const payment = D1.PRODUCTS.filter(name => ['翼支付', '白条分期', '订单支付', '智慧营销'].includes(name) && names.includes(name));
  if (payment.length) blocks.push(D1.paymentSignSection(payment, kind));
  if (names.includes('分账')) blocks.push(D1.productSignSection('分账', kind));
  if (names.includes('银行账户')) blocks.push(D1.productSignSection('银行账户', kind));
  if (names.includes('D+1结算')) blocks.push(D1.productSignSection('D+1结算', kind));
  return blocks.join('');
};
D1.openAgreementNames = function (names = D1.openProducts()) {
  return names.map(D1.agreementName);
};
D1.displayProducts = function (names) { return names.map(D1.productDisplayName).join('、'); };
D1.renderCspMessage = function () {
  const isChange = D1.state.signType === 'change';
  const names = D1.signProducts();
  const product = D1.displayProducts(names);
  const title = isChange ? '费率信息变更待签署协议' : `${product}产品开通待签署协议`;
  const detail = isChange ? '您的费率信息变更申请已通过，请重新签署协议' : `您的【${product}】产品开通申请已通过，请签署协议`;
  const content = `<div class="desktop-page-title csp-message-title"><h2>消息详情</h2><button class="button button-secondary" data-go="mobile-workorders">返回</button></div>
    <section class="csp-message-body"><h3>${title}</h3><time>2026-11-23 11:09:15</time>
      <p>${detail} <button class="link" data-action="open-sign-entry">点击查看</button></p>
      ${isChange ? '' : `<p>下级机构${product}产品费率默认与一级机构一致，如有需要，请您及时修改下级机构的${product}产品费率。</p>`}</section>`;
  return D1.cspShell(content, { panel: false, username: '曹县億柯凯瑞箱包店', tabs: [['首页', 'mobile-entry'], ['本机构管理', 'csp-rates'], ['消息中心', 'csp-sign']], activeTab: '消息中心' });
};

D1.renderCspSign = function () {
  const isChange = D1.state.route === 'csp-agreement-change';
  const names = D1.signProducts();
  const agreements = isChange ? ['D1结算收费产品补充协议'] : D1.openAgreementNames(names);
  const agreementText = agreements.map(name => `<a class="csp-agreement-link" data-action="view-agreement" data-name="${name}">《${name}》</a>`).join('');
  const sections = isChange ? D1.d1ChangeSignSection() : D1.signProductSections(names);
  const buttonText = { none: '立即签约', signing: '继续签约', failed: '重新签约', signed: '立即签约' }[D1.state.signStatus] || '立即签约';
  const content = `<div class="sign-page-title">签署协议——线上电子签约，完成后可下载电子协议，快速方便</div>
    <p class="csp-sign-cause">由于贵司${isChange ? '费率信息变更' : '产品开通'}申请已通过，${agreementText}需重新签署</p>
    <section class="csp-sign-block"><h3 class="csp-sign-confirm-title">请确认以下费率信息并完成签约</h3>
      ${sections}
      <div class="csp-sign-footer center"><button class="button button-primary" data-action="start-sign">${buttonText}</button></div></section>`;
  return D1.cspShell(content);
};

/* 天阙封装层签约页：在新标签页打开，签约结果通过本地存储回传给原签约页 */
D1.renderCspEsign = function () {
  const status = localStorage.getItem('d1-esign-status');
  const statusHtml = status === 'signed' ? '<span class="status-pill status-success">已签约</span>' : status === 'failed' ? '<span class="status-pill status-danger">签约失败</span>' : '<span class="status-pill status-warning">签约中</span>';
  const content = `<div class="sign-success"><div class="success-check">✎</div><h2>天阙封装签约页</h2>
    <p>当前签约任务：${D1.state.signType === 'change' ? '费率信息变更' : '产品开通'} · ${D1.displayProducts(D1.signProducts())}</p>
    <div class="result-strip"><span>签约主体：<strong>生产测试代理商111</strong></span><span>签约状态：${statusHtml}</span></div>
    <div class="csp-sign-footer center"><button class="button button-primary" data-action="esign-finish">完成签署</button><button class="button button-secondary" data-action="esign-fail">模拟签约失败</button></div>
    <p class="esign-back-tip">签署完成后回到原签约页，点击「已完成签约」查询签约结果。</p></div>`;
  return D1.cspShell(content);
};

D1.renderCspComplete = function () {
  const isChange = D1.state.signType === 'change';
  const names = D1.signProducts();
  const product = D1.displayProducts(names);
  const content = `<div class="sign-success"><div class="success-check">✓</div><h2>签约完成</h2><p>${product}产品${isChange ? '费率变更' : '开通'}协议已完成电子签署，系统将自动配置产品权限与签约费率</p><div class="result-strip"><span>签约主体：<strong>生产测试代理商111</strong></span><span>${isChange ? '变更产品' : '开通产品'}：<strong>${product}</strong></span><span>完成时间：<strong>2026-11-23 11:18</strong></span></div><div class="csp-sign-footer center"><button class="button button-primary" data-action="view-agreement" data-name="D1结算收费产品补充协议">查看协议</button><button class="button button-primary" data-go="omp-order">查看配置结果</button></div></div>`;
  return D1.cspShell(content);
};

D1.renderCspArchive = function () {
  const selectable = D1.state.archiveMode;
  const baseSupplement = ['分账结算业务补充协议', 'T+0即时到账业务补充协议', '线上订单对账补充协议'];
  const selectedAgreements = D1.openAgreementNames(D1.signProducts()).filter(n => !baseSupplement.includes(n) && n !== 'D1结算收费产品补充协议');
  const supplement = [...baseSupplement, ...selectedAgreements];
  if (D1.state.signType === 'change' || D1.signProducts().includes('D+1结算')) supplement.push('D1结算收费产品补充协议');
  const groups = [
    ['基础类协议', ['收单机构基础合作服务协议', '商户入网基础服务协议']],
    ['补充协议', supplement],
    ['推广合作类协议', ['营销活动增值合作协议', '渠道推广合作协议']],
    ['其它类型', ['保密信息合作协议', '银行账户服务协议']]
  ];
  const allNames = groups.flatMap(g => g[1]);
  const allSelected = allNames.every(n => D1.state.archiveSelected.includes(n));
  const selectedCount = D1.state.archiveSelected.length;
  const content = `<h2 class="archive-page-title">服务协议</h2>
    <div class="archive-toolbar">${selectable ? `<label><input type="checkbox" data-action="archive-select-all" ${allSelected ? 'checked' : ''}> 全选/取消全选</label>` : '<span class="archive-hint">点击「批量下载」可勾选协议并打包下载</span>'}<span class="archive-actions">${selectable ? `<button class="button button-primary" data-action="archive-download" ${selectedCount ? '' : 'disabled'}>确认下载${selectedCount ? `（${selectedCount}）` : ''}</button><button class="button button-secondary" data-action="archive-cancel">取消</button>` : '<button class="button button-secondary" data-action="archive-batch">批量下载</button>'}</span></div>
    ${groups.map(g => {
      const collapsed = !!D1.state.archiveCollapsed[g[0]];
      const cells = g[1].map(n => `<label class="agreement-cell">${selectable ? `<input type="checkbox" data-agreement-check="${n}" ${D1.state.archiveSelected.includes(n) ? 'checked' : ''}>` : ''} ${n}</label>`).join('');
      return `<section class="agreement-group"><header class="agreement-group-header" data-action="toggle-agreement-group" data-group="${g[0]}"><strong>${collapsed ? '▸' : '▾'} ${g[0]}（${g[1].length}份）</strong></header>${collapsed ? '' : `<div class="agreement-grid">${cells}</div>`}</section>`;
    }).join('')}`;
  return D1.cspShell(content, { panel: 'csp-plain' });
};

D1.renderOmpList = function () {
  const currentStatus = D1.state.signed && D1.state.signType === 'open' ? '已完成' : D1.state.openApproval;
  const statusClass = currentStatus === '已完成' ? 'status-success' : currentStatus === '审批驳回' ? 'status-danger' : 'status-warning';
  const statusText = currentStatus === '审批驳回' ? '审核驳回待处理' : currentStatus;
  const rows = [
    ['1', '2026-11-23<br>10:28:54', '2026-11-23<br>11:20:10', '若竹', D1.ORG, '99751919', '产品开通', `<span class="status-pill ${statusClass}">${statusText}</span>`, '', '<button class="link" data-action="omp-detail">详情</button>'],
    ['2', '2025-11-13<br>16:42:18', '2025-11-13<br>16:41:36', '怼怼', '曹县億柯凯瑞箱包店-066', '59373123', '产品开通', '<span class="status-pill status-success">已完成</span>', '', '<button class="link" data-action="omp-detail">详情</button>'],
    ['3', '2025-11-13<br>10:36:32', '2025-11-13<br>10:37:21', '燚燚', '曹县億柯凯瑞箱包店-y02', '86357747', '产品开通', '<span class="status-pill status-warning">待负责人审批</span>', '', '<button class="link" data-action="omp-detail">详情</button> <button class="link" data-action="close-order">关闭</button>'],
    ['4', '2025-06-26<br>15:46:27', '2025-06-26<br>15:47:03', '测试-BD1', '天津晋堃煤焦储运有限责任公司', '94660881', '产品开通', '<span class="status-pill status-warning">待签约</span>', '', '<button class="link" data-action="omp-detail">详情</button> <button class="link" data-action="close-order">关闭</button>'],
    ['5', '2025-06-20<br>11:35:39', '2025-06-20<br>11:36:10', '怼怼', '曹县億柯凯瑞箱包店dl1102', '57400750', '产品开通', '<span class="status-pill status-neutral">已关闭</span>', '', '<button class="link" data-action="omp-detail">详情</button>'],
    ['6', '2025-05-14<br>20:25:25', '2025-05-14<br>20:27:02', '测试-BD1', '曹县億柯凯瑞箱包店dl1102', '92937419', '产品开通', '<span class="status-pill status-success">已完成</span>', '', '<button class="link" data-action="omp-detail">详情</button>'],
    ['7', '2025-05-14<br>20:04:26', '2025-05-14<br>20:06:18', '测试-BD1', '曹县億柯凯瑞箱包店dl1104', '52669549', '产品开通', '<span class="status-pill status-danger">审核驳回待处理</span>', '', '<button class="link" data-action="omp-detail">详情</button> <button class="link" data-action="close-order">关闭</button>'],
    ['8', '2025-05-14<br>18:08:54', '2025-05-14<br>18:11:10', '测试-BD1', '曹县億柯凯瑞箱包店dl1104', '19495661', '产品开通', '<span class="status-pill status-danger">审核驳回待处理</span>', '', '<button class="link" data-action="omp-detail">详情</button> <button class="link" data-action="close-order">关闭</button>']
  ];
  const filters = `<div class="omp-filter-grid">
    <label>申请时间：<input class="desktop-input" value="2025-04-20 ~ 2026-04-20" readonly></label>
    <label>注册名称：<input class="desktop-input" placeholder="请输入注册名称"></label>
    <label>业务经理：<input class="desktop-input" placeholder="请选择"></label>
    <label>申请状态：<select class="desktop-select"><option>请选择</option><option>已完成</option><option>待负责人审批</option><option>待签约</option><option>审核驳回待处理</option><option>已关闭</option></select></label>
    <label>风控抽检：<select class="desktop-select"><option>请选择</option><option>是</option><option>否</option></select></label>
    <label>机构编号：<input class="desktop-input" placeholder="请输入机构编号"></label>
    <label>是否申请微信渠道号：<select class="desktop-select"><option>是</option><option>否</option></select></label>
    <label>申请类型：<select class="desktop-select"><option>请选择</option><option>产品开通</option><option>费率信息变更</option></select></label>
  </div>
  <div class="omp-filter-actions"><button class="button button-secondary" data-action="omp-export" data-name="列表导出">列表导出</button><button class="button button-secondary" data-action="omp-export" data-name="渠道号申请导出">渠道号申请导出</button><button class="button button-secondary" data-action="omp-export" data-name="批量下载协议">批量下载协议</button><span style="flex:1"></span><button class="button button-secondary" data-action="omp-reset">重置</button><button class="button button-primary" data-action="omp-query">查询</button></div>`;
  const table = `<div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>序号</th><th>申请时间</th><th>更新时间</th><th>业务经理</th><th>注册名称</th><th>机构编号</th><th>申请类型</th><th>申请状态</th><th>风控抽检</th><th>操作</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="omp-table-foot">共 8 条</div>`;
  const content = `<div class="desktop-breadcrumb">机构管理 <span>›</span> <strong>机构签约管理</strong></div>
    <section class="desktop-card">${filters}</section>
    <section class="desktop-card">${table}</section>`;
  return D1.ompShell('机构签约管理', content);
};

D1.ompDetail = function () {
  /* 详情须用签约产品 key（D+1结算）而非勾选 key（D+1收费），否则 signProductSections 匹配不到 D1 费率区 */
  const names = D1.signProducts();
  const sections = D1.signProductSections(names, 'open');
  D1.modal('产品开通详情', `<div class="omp-detail-head"><div>机构名称：${D1.ORG}</div><div>机构ID：99751919</div><div>合作经理：若竹</div></div>
    <div class="omp-detail-sub">申请类型：产品开通</div>
    <div class="omp-sign-data">${sections}</div>`, `<button class="button button-primary" data-action="close-modal">确定</button>`, 'modal-lg');
};

D1.renderOmpRate = function () {
  const fee = D1.currentFee();
  const d1Matrix = D1.feeMatrix(fee);
  /* 银行账户费率仅库表存储，不在 OMP-机构管理页面展示 */
  const names = D1.signProducts().filter(name => name !== '银行账户');
  const rows = [];
  names.forEach(name => {
    if (name === 'D+1结算') {
      D1.RATE_METHODS.forEach(method => {
        const group = d1Matrix[method];
        const empty = D1.groupIsEmpty(group);
        rows.push(`<tr><td><strong>D1结算收费</strong><br><small style="color:#96a1af">${method} · 次自然日结算</small></td><td><div class="permission-cell"><span class="permission-icon">✓</span><span class="status-pill status-success">已开通</span></div></td><td>${method}</td><td>${empty ? '—' : [Number(group.percentage) > 0 && '百分比', Number(group.fixed) > 0 && '固定值'].filter(Boolean).join('+')}</td><td><strong style="color:#246bfe">${D1.matrixGroupText(group)}</strong></td><td>${Number(group.min) > 0 ? D1.formatFeeNumber(group.min) : '—'}</td><td>${Number(group.max) > 0 ? D1.formatFeeNumber(group.max) : '—'}</td><td>2026-11-23 11:20</td><td><button class="link" data-action="rate-history">查看历史</button></td></tr>`);
      });
      return;
    }
    const schema = D1.PRODUCT_SCHEMA[name];
    const productFee = D1.productFee(name);
    schema.groups.forEach(g => g.fields.forEach(f => {
      const label = g.sub ? `${g.sub} ${f.label}` : f.label;
      const value = D1.formatFeeNumber(productFee[f.key]);
      const display = value ? `${value}${f.unit === '%' ? '%' : ` ${f.unit}`}` : '—';
      rows.push(`<tr><td><strong>${name}</strong><br><small style="color:#96a1af">${label}</small></td><td><div class="permission-cell"><span class="permission-icon">✓</span><span class="status-pill status-success">已开通</span></div></td><td>—</td><td>${f.unit === '%' ? '百分比' : '固定值'}</td><td><strong style="color:#246bfe">${display}</strong></td><td>—</td><td>—</td><td>2026-11-23 11:20</td><td>—</td></tr>`);
    }));
  });
  const rateTitle = names.length > 1 || names[0] !== 'D+1结算' ? '产品签约费率' : '结算产品签约费率';
  const historyBtn = names.includes('D+1结算') ? '<button class="button button-secondary" data-action="rate-history">历史配置记录</button>' : '';
  const content = `<div class="desktop-page-title"><div><h2>机构详情</h2><p>机构编号：99751919</p></div><div class="omp-page-actions"><button class="button button-secondary" data-go="omp-history">机构历史记录</button><button class="button button-secondary" data-go="omp-order">查看工单</button></div></div>
    <section class="desktop-card"><nav class="inner-tabs">${['费率信息', '公共参数', '特殊费率', '秘钥管理', '接口权限', '渠道参数', '分润配置', '实名及活动', '分账配置', '进件机构默认费率'].map((t, i) => `<button class="inner-tab ${i === 0 ? 'active' : ''}">${t}</button>`).join('')}</nav><div class="desktop-card-title"><h3>${rateTitle}</h3>${historyBtn}</div><div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>产品名称</th><th>产品权限</th><th>收费方式</th><th>费率类型</th><th>签约费率</th><th>保底（元）</th><th>封顶（元）</th><th>生效时间</th><th>操作</th></tr></thead><tbody>${rows.join('')}</tbody></table></div><div class="table-footnote">${D1.icon('info')}产品权限与是否收费分别判断；机构签约费率不等同于商户实际收费费率。</div></section>`;
  return D1.ompShell('合作机构管理', content);
};

D1.renderOmpOrder = function () {
  const failed = D1.state.configFailed;
  const isChange = D1.state.signType === 'change';
  const fee = D1.currentFee();
  const names = D1.signProducts();
  const sections = D1.signProductSections(names);
  const configs = names.flatMap(name => {
    const label = D1.productDisplayName(name);
    const summary = name === 'D+1结算' ? D1.feeText(fee) : '已按本次签约费率配置';
    return [[`${label} 产品权限`, '已开通', false], [`${label} 签约费率`, summary, false]];
  });
  configs.push(['机构成本', failed ? '配置服务暂不可用，请重试' : '按已确认成本配置完成', failed]);
  configs.push(['协议归档', isChange ? 'D1结算收费产品补充协议' : D1.openAgreementNames(names).join('、'), false]);
  const content = `<div class="desktop-breadcrumb">机构签约管理 <span>›</span> <strong>产品开通详情</strong></div><section class="desktop-card"><div class="omp-detail-head"><div>机构名称：${D1.ORG}</div><div>机构ID：99751919</div><div>合作经理：若竹</div></div><div class="omp-detail-sub">申请类型：${isChange ? '费率信息变更' : '产品开通'} · <span class="${failed ? 'text-danger' : 'text-success'}">${failed ? '部分配置失败' : '工单已完成'}</span></div><div class="omp-sign-data">${sections}</div></section>
    <section class="desktop-card"><div class="desktop-card-title"><h3>自动配置明细</h3><button class="button button-secondary" data-action="refresh-config">重新查询</button></div><div class="config-list">${configs.map(c => `<div class="config-row ${c[2] ? 'failed' : ''}"><span class="config-status-icon">${c[2] ? '!' : '✓'}</span><div class="config-row-content"><strong>${c[0]}</strong><p>${c[1]}</p></div>${c[2] ? '<button class="button button-primary" data-action="retry-config">重试</button>' : '<span class="status-pill status-success">配置成功</span>'}<time class="config-time">2026-11-23 11:20</time></div>`).join('')}</div><div class="table-footnote">${D1.icon('info')}配置失败不改变签约事实；重试仅处理失败项，已成功配置不重复覆盖。</div></section>`;
  return D1.ompShell('机构签约管理', content);
};

D1.bankOrgs = [['99751919', '曹县億柯凯瑞箱包店'], ['59373123', '曹县億柯凯瑞箱包店-066'], ['86357747', '曹县億柯凯瑞箱包店-y02']];
D1.bankOrgName = function (orgId) { const hit = D1.bankOrgs.find(o => o[0] === orgId); return hit ? hit[1] : orgId; };

/* OMP 机构历史记录：工单造成的权限与费率变更落库展示，操作人「工单变更」 */
D1.renderOmpHistory = function () {
  const fee = D1.currentFee();
  const rows = [
    ['1', '2026-11-23 11:20', '99751919', D1.bankOrgName('99751919'), '产品开通', `D1结算收费：产品权限 未开通 → 已开通；签约费率 ${D1.feeText(fee)}`, '工单变更'],
    ['2', '2026-11-23 11:20', '99751919', D1.bankOrgName('99751919'), '费率信息变更', `D1结算收费：签约费率 笔笔收 0.38% → ${D1.feeText(fee)}；原费率记录作废`, '工单变更'],
    ['3', '2025-11-13 16:42', '59373123', D1.bankOrgName('59373123'), '运营手工修改', '智慧营销：签约费率 0.25% → 0.23%', '运营-怼怼']
  ];
  const content = `<div class="desktop-breadcrumb">机构管理 <span>›</span> 合作机构管理 <span>›</span> <strong>历史记录</strong></div>
    <section class="desktop-card"><div class="omp-filter-grid">
      <label>机构编号：<input class="desktop-input" placeholder="请输入机构编号"></label>
      <label>变更类型：<select class="desktop-select"><option>请选择</option><option>产品开通</option><option>费率信息变更</option><option>运营手工修改</option></select></label>
      <label>操作人：<input class="desktop-input" placeholder="请输入操作人"></label>
      <label>变更时间：<input class="desktop-input" value="2026-01-01 ~ 2026-12-31" readonly></label>
    </div><div class="omp-filter-actions"><span style="flex:1"></span><button class="button button-secondary" data-action="omp-reset">重置</button><button class="button button-primary" data-action="omp-query">查询</button></div></section>
    <section class="desktop-card"><div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>序号</th><th>变更时间</th><th>机构编号</th><th>机构名称</th><th>工单类型</th><th>变更内容</th><th>操作人</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="table-footnote">${D1.icon('info')}由「产品开通」「费率信息变更」工单造成的机构信息变更，操作人统一为「工单变更」；历史记录只读，仅支持查询。</div></section>`;
  return D1.ompShell('合作机构管理', content);
};

/* OMP 档案管理-协议归档：签约完成后自动归档 */
D1.renderOmpArchive = function () {
  const rows = [
    ['1', '99751919', 'SYSTEM', 'D1结算收费产品补充协议', 'D1结算收费补充协议', '渠道一部', '随行付支付有限公司', '曹县億柯凯瑞箱包店', '2026-11-23', '2027-11-22', '是', '无', '<span class="status-pill status-success">合作中</span>', '<button class="link" data-action="view-agreement" data-name="D1结算收费产品补充协议">详情</button> <button class="link" data-action="download-agreement" data-name="D1结算收费产品补充协议">下载</button>'],
    ['2', '99751919', 'SYSTEM', 'D1结算收费产品补充协议（旧版）', 'D1结算收费补充协议', '渠道一部', '随行付支付有限公司', '曹县億柯凯瑞箱包店', '2025-06-18', '2026-06-17', '是', '无', '<span class="status-pill status-neutral">已作废</span>', '<button class="link" data-action="view-agreement" data-name="D1结算收费产品补充协议">详情</button> <button class="link" data-action="download-agreement" data-name="D1结算收费产品补充协议">下载</button>'],
    ['3', '59373123', 'SYSTEM', '国际银行卡收单服务协议', '国际银行卡收单服务协议', '渠道一部', '随行付支付有限公司', '曹县億柯凯瑞箱包店-066', '2025-11-02', '2026-11-01', '是', '无', '<span class="status-pill status-success">合作中</span>', '<button class="link" data-action="view-agreement" data-name="国际银行卡收单服务协议">详情</button> <button class="link" data-action="download-agreement" data-name="国际银行卡收单服务协议">下载</button>'],
    ['4', '59373123', 'SYSTEM', '银行账户服务协议', '银行账户服务协议', '渠道一部', '随行付支付有限公司', '曹县億柯凯瑞箱包店-066', '2025-11-02', '2026-11-01', '是', '无', '<span class="status-pill status-success">合作中</span>', '<button class="link" data-action="view-agreement" data-name="银行账户服务协议">详情</button> <button class="link" data-action="download-agreement" data-name="银行账户服务协议">下载</button>']
  ];
  const content = `<div class="desktop-breadcrumb">档案系统 <span>›</span> 档案管理 <span>›</span> <strong>协议归档</strong></div>
    <section class="desktop-card"><div class="omp-filter-grid">
      <label>机构编号：<input class="desktop-input" placeholder="请输入机构编号"></label>
      <label>协议类型：<select class="desktop-select"><option>请选择</option><option>D1结算收费补充协议</option><option>银行账户服务协议</option><option>国际银行卡收单服务协议</option></select></label>
      <label>协议状态：<select class="desktop-select"><option>请选择</option><option>合作中</option><option>已作废</option></select></label>
      <label>归档时间：<input class="desktop-input" value="2025-01-01 ~ 2026-12-31" readonly></label>
    </div><div class="omp-filter-actions"><button class="button button-secondary" data-action="omp-reset">重置</button><button class="button button-primary" data-action="omp-query">查询</button><span style="flex:1"></span><button class="button button-secondary" data-action="upload-agreement">上传协议</button><button class="button button-secondary" data-action="omp-export">导出</button></div></section>
    <section class="desktop-card"><div class="desktop-table-wrap"><table class="desktop-table"><thead><tr><th>序号</th><th>业务ID</th><th>归档人</th><th>协议名称</th><th>协议类型</th><th>部门</th><th>甲方公司</th><th>乙方公司</th><th>协议开始日期</th><th>协议结束日期</th><th>是否自动续约</th><th>预警时间</th><th>协议状态</th><th>操作</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="table-footnote">${D1.icon('info')}签约完成后自动归档：一个工单签署 N 份协议生成 N 条记录；费率变更生成新协议时原协议作废。归档人固定 SYSTEM；甲方按签约主体；乙方个代取姓名、非个代取机构注册名称；期限取生成日至明年同日期-1；自动续约。</div></section>`;
  return D1.ompShell('档案管理', content);
};

D1.desktopRenderers = {
  'csp-sign': D1.renderCspMessage,
  'csp-agreement': D1.renderCspSign,
  'csp-agreement-change': D1.renderCspSign,
  'csp-esign': D1.renderCspEsign,
  'csp-complete': D1.renderCspComplete,
  'csp-archive': D1.renderCspArchive,
  'omp-list': D1.renderOmpList,
  'omp-rate': D1.renderOmpRate,
  'omp-history': D1.renderOmpHistory,
  'omp-archive': D1.renderOmpArchive,
  'omp-order': D1.renderOmpOrder
};
