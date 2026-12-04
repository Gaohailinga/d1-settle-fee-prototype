window.D1 = window.D1 || {};

D1.reviewMode = document.body.classList.contains('review-mode');
/* 结算时间为枚举字段，枚举值「次自然日结算」置灰不可选，下拉框置灰展示 */
D1.SETTLE_TIME_OPTIONS = ['次自然日结算'];
D1.createOpenRateMatrix = () => ({
  '笔笔收': { percentage: '0', fixed: '0', min: '', max: '' },
  '节假日收': { percentage: '0', fixed: '0', min: '', max: '' }
});
D1.state = {
  route: 'mobile-entry',
  products: ['D+1收费'],
  productFees: {},
  open: { settleTime: '次自然日结算', chargeType: '笔笔收', rateTypes: [], rate: '0', fixedRate: '0', min: '', max: '', material: false, rateMatrix: D1.createOpenRateMatrix() },
  change: { settleTime: '次自然日结算', chargeType: '笔笔收', rateTypes: ['百分比', '固定值'], rate: '0.45', fixedRate: '1', min: '0', max: '20', material: false, rateMatrix: { '笔笔收': { percentage: '0.45', fixed: '1.00', min: '0', max: '20.00' }, '节假日收': { percentage: '0.50', fixed: '1.20', min: '0', max: '0' } } },
  orgD1Enabled: false,
  /* effective 为当前机构 D+1 已生效配置（演示数据）；变更首屏只读展示，进入编辑时复制到 change */
  effective: { settleTime: '次自然日结算', chargeType: '笔笔收', rateTypes: ['百分比'], rate: '0.38', fixedRate: '0', min: '0.10', max: '5.00', material: false, rateMatrix: { '笔笔收': { percentage: '0.38', fixed: '0', min: '0.10', max: '5.00' }, '节假日收': { percentage: '0.45', fixed: '0', min: '0.20', max: '6.00' } } },
  changeEditing: false,
  signChangeCollapsed: {},
  profitPolicy: 'none',
  settlementPermission: { d1: true, d1Fee: false },
  openApproval: '待负责人审批',
  changeApproval: '待负责人审批',
  signType: 'open',
  signed: false,
  signStatus: 'none',
  signUrl: '',
  signAttempt: 0,
  archiveMode: false,
  archiveSelected: [],
  archiveCollapsed: { '推广合作类协议': true, '其它类型': true },
  configFailed: false,
  rejectReason: ''
};

D1.routes = [
  { group: '掌中宝', system: 'BD 与负责人', items: [
    ['mobile-entry', '功能开通入口', 'entry'],
    ['mobile-open', '产品开通填写', 'form'],
    ['mobile-open-approval', '产品开通审批', 'approval'],
    ['mobile-change-entry', '信息变更入口', 'entry'],
    ['mobile-change', '费率信息变更', 'form'],
    ['mobile-change-approval', '费率变更审批', 'approval'],
    ['mobile-workorders', '我的工单', 'order']
  ]},
  { group: 'CSP 机构管理平台', system: '机构管理员', items: [
    ['csp-sign', '消息详情', 'sign'],
    ['csp-agreement', '机构产品开通协议签约确认页', 'sign'],
    ['csp-agreement-change', '费率信息变更签约确认页', 'sign'],
    ['csp-esign', '封装层签约页', 'sign'],
    ['csp-complete', '签约完成', 'success'],
    ['csp-archive', '已签协议归档', 'archive']
  ]},
  { group: 'OMP 运营管理平台', system: '运营与运维', items: [
    ['omp-list', '机构签约管理', 'order'],
    ['omp-permission', 'D1子权限配置', 'org'],
    ['omp-rate', '机构权限与费率', 'rate'],
    ['omp-history', '机构历史记录', 'order'],
    ['omp-archive', '档案管理-协议归档', 'archive'],
    ['omp-order', '工单配置结果', 'order']
  ]}
];

D1.meta = {
  'omp-list': { title: '机构签约管理', context: 'OMP · 机构管理 · 机构签约管理', notes: ['沿用原机构签约管理列表，新增 D1结算收费费率相关工单。', '申请类型支持产品开通与费率信息变更，操作列提供详情与关闭。', '详情弹窗按原系统表格展示 D1结算收费 收费方式、费率类型、费率值与保底封顶。'], callout: '列表仅展示工单与费率快照，权限与正式费率以机构详情为准。', demos: [['查看 D1结算收费 工单配置结果', 'go-omp-order']] },
  'mobile-entry': { title: '功能开通入口', context: '掌中宝 · 机构详情 · 功能开通', notes: ['入口仅保留产品开通类功能：产品开通、D0产品开通、推荐权限开通。', '费率信息变更不在功能开通入口内，从机构详情下的独立「信息变更」页进入，与工商信息变更、结算信息变更并列。', '点击「产品开通」进入产品开通填写；产品开通与费率变更在各自工单内完成，不在入口页直接修改生效配置。', '变更链路：信息变更入口 → 当前生效费率（只读）→ 变更费率（编辑）→ 负责人审批 → CSP 重新签约 → 新增生效记录并作废旧记录 → 协议归档。'], callout: '入口只负责导航；是否允许提交仍需在工单内校验未完结申请。', demos: [['进入信息变更入口', 'go-mobile-change-entry'], ['模拟未完结工单', 'demo-pending-order']] },
  'mobile-change-entry': { title: '信息变更入口', context: '掌中宝 · 机构详情 · 信息变更', notes: ['机构详情下的独立「信息变更」页，与功能开通入口分离，含工商信息变更、结算信息变更、费率信息变更三项。', '工商信息变更、结算信息变更沿用原系统既有功能，本次不在改造范围。', '点击「费率信息变更」进入 D1结算收费费率变更：先只读展示当前生效费率，点击「变更费率」后进入编辑表单并预填当前生效配置。'], callout: '费率变更与产品开通入口分离；未完结工单校验仍在变更工单内触发。', demos: [['进入费率信息变更', 'go-mobile-change']] },
  'mobile-open': { title: '产品开通填写', context: '掌中宝 · 功能开通 · 产品开通 · D1结算收费', notes: ['产品名统一展示为「D1结算收费」，内部工单标识不变。', 'D1结算收费的分组、行高与输入框样式完全复用银行账户产品中信、网商的开通展示样式；笔笔收、节假日收分别作为分组标题。', '每个收费方式下分别设置：百分比费率、固定值费率、保底值、封顶值，共八项输入；百分比费率、固定值费率默认填充 0，保底值、封顶值非必填、默认为空。', '提交校验：百分比费率、固定值费率必填，保底值、封顶值非必填，数值非负、百分比最多四位小数且不超过 100%、其余最多两位小数；保底/封顶均非 0 时封顶值必须大于保底值。D1结算收费不涉及低费率红线，无低成本拦截提示及审批材料上传。', '机构未开通 D1 时，勾选 D1结算收费 后在产品下方小字提示「该机构未开通D1结算，本次产品开通将同时开通D1结算」，提交不再弹窗确认；签约完成后系统同时勾选 D1 与 D1结算收费 产品权限。'], callout: '演示可直接填入费率并提交；D1结算收费不设置低费率红线校验。', demos: [['填入全部费率', 'demo-open-matrix'], ['恢复全部为 0', 'demo-open-zero']] },
  'mobile-open-approval': { title: '产品开通审批', context: '掌中宝 · 工单中心 · 产品开通审核', notes: ['负责人可查看机构信息、D+1 权限申请和完整费率组。', 'D1结算收费不涉及审批材料，审批页仅展示费率信息。', '审批通过后进入待签约，审批驳回后保留修改并重新提交入口。', '审批页只读，不允许直接修改 BD 已提交的费率。'], callout: '审批通过只代表进入签约流程，不提前写入产品权限或正式费率。', demos: [['审批通过并进入签约', 'approve-open'], ['驳回并填写原因', 'reject-open']] },
  'mobile-change': { title: '费率信息变更', context: '掌中宝 · 机构详情 · 信息变更 · 费率信息变更 · D1结算收费', notes: ['从独立「信息变更」页进入，不在产品开通入口内。', '编辑表单展示「D1结算收费」费率模块，与产品开通完全一致：笔笔收、节假日收分组，每组含百分比费率、固定值费率、保底值、封顶值八项输入。', '字段初始化预填当前生效配置。', '提交校验：百分比费率、固定值费率必填，保底值、封顶值非必填，数值非负、百分比最多四位小数且不超过 100%、其余最多两位小数；保底/封顶均非 0 时封顶值必须大于保底值。D1结算收费不涉及低费率红线，无低成本拦截提示及审批材料上传。', '分润处理要求两个选项均置灰不可操作，默认「无需处理（从修改成功当日起生效）」，不带必填星号、不参与提交校验；选项下方小字提示「分账、结算相关产品不适用分润处理要求」。'], callout: '产品已开通状态不随费率变更重置。', demos: [['恢复全部为 0', 'demo-change-empty'], ['模拟保底高于封顶', 'demo-limit-error']] },
  'mobile-change-approval': { title: '费率变更审批', context: '掌中宝 · 工单中心 · 费率信息变更审核', notes: ['审批页对比展示变更前后费率，并展示本次完整新费率组。', '保底值、封顶值非必填，未配置时显示「未配置」，不参与必填校验。', 'D1结算收费不涉及审批材料，审批页仅展示费率信息。', '通过后进入重新签约；驳回后可返回修改，原生效费率不受影响。', '审批与签约未完成前，不得提前变更 OMP 正式展示值。'], callout: '费率变更签约前需提醒：下级机构与商户费率不会自动更新。', demos: [['审批通过并进入签约', 'approve-change'], ['驳回并填写原因', 'reject-change']] },
  'mobile-workorders': { title: '工单管理', context: '掌中宝 · 工单管理 · 功能开通', notes: ['沿用原工单管理的分类筛选与卡片列表。', '展示产品开通、协议签约与费率信息变更工单。', '点击工单进入对应审批或签约页面。'], callout: '工单状态与原系统一致：待负责人审批、待机构签约等。', demos: [] },
  'csp-sign': { title: '消息详情', context: 'CSP · 消息中心 · 产品开通待签署协议', notes: ['沿用原消息详情版式，D+1 申请通过后进入待签署协议消息。', '消息中提供「点击查看」，进入原独立电子签约页。', '下级机构费率默认与一级机构一致，需单独修改。'], callout: '签约前不得提前展示 OMP 正式费率。', demos: [['按产品开通流程签约', 'demo-sign-open'], ['按费率变更流程签约', 'demo-sign-change']] },
  'csp-agreement': { title: '机构产品开通协议签约确认页', context: 'CSP · 消息中心 · 独立电子签约页', notes: ['产品开通场景沿用原独立签约页版式，展示完整费率组（结算时间＋八项平铺）。', '点击立即签约弹出确认弹窗，签约成功后进入完成页。'], callout: '签约成功才允许进入自动配置环节。', demos: [['查看费率信息变更签约确认页', 'demo-sign-change']] },
  'csp-agreement-change': { title: '费率信息变更签约确认页', context: 'CSP · 消息中心 · 独立电子签约页', notes: ['费率信息变更签约确认页与产品开通分开：按「费率信息」分组卡片展示变更前后对比，卡片标题为笔笔收/节假日收，表头为 产品类型/费率项/变更前/变更后。', '仅展示本次发生变更的费率项，未变更内容不展示；变更后列蓝色高亮，卡片支持收起/展开。', '签约前提示下级机构与商户费率不会自动更新；签约成功后进入完成页。'], callout: '签约成功才允许进入自动配置环节。', demos: [['查看产品开通签约确认页', 'demo-sign-open']] },
  'csp-complete': { title: '签约完成', context: 'CSP · 协议签约 · 签约完成结果页', notes: ['明确展示签约完成、D+1 产品费率摘要和已签协议。', '支持查看、下载本次协议，并可继续查看自动配置结果。', '签约完成与配置成功分开表达，配置失败不得回写为签约失败。'], callout: '完成页产品权限与费率分开展示。', demos: [['查看工单配置结果', 'go-omp-order'], ['进入已签协议归档', 'go-csp-archive']] },
  'csp-archive': { title: '已签协议归档', context: 'CSP · 我的信息 · 服务协议', notes: ['D1结算收费产品补充协议归入补充协议分组。', '保留分组折叠、单份查看下载、批量选择与批量下载交互。', '全选仅选择当前已展开且可见的协议；取消后退出批量选择状态。'], callout: '协议文件与签署时间为演示数据，正式内容以签约系统返回为准。', demos: [['进入批量下载', 'demo-archive-batch'], ['折叠补充协议分组', 'demo-archive-collapse']] },
  'omp-permission': { title: 'D1子权限配置', context: 'OMP · 合作机构管理 · 编辑机构 · 结算', notes: ['结算产品权限中新增 D1 的子权限「D1结算收费」。', '勾选 D1 时展示子权限；取消 D1 时立即隐藏并清除子权限勾选。', '重新勾选 D1 后子权限默认不勾选，保存时仅提交当前可见且已勾选的权限。', 'BD 提交开通时确认「一并开通 D1」后，机构签约完成时自动同时勾选 D1结算收费 与 D1结算。'], callout: 'D1 为父权限，D1结算收费为子权限；子权限不能脱离父权限单独生效。', demos: [] },
  'omp-rate': { title: '机构权限与费率', context: 'OMP · 合作机构管理 · 机构详情 · 费率信息', notes: ['D1结算收费在「产品名称」列按「收费方式＋计费项」完整命名展示八行：D1结算收费笔笔收百分比、D1结算收费笔笔收固定值、D1结算收费笔笔收保底、D1结算收费笔笔收封顶、D1结算收费节假日收百分比、D1结算收费节假日收固定值、D1结算收费节假日收保底、D1结算收费节假日收封顶；每个计费项只在对应维度列展示数值（百分比、固定值落「费率」与「客户端默认显示费率」，保底落「下限」、封顶落「上限」），其余列以 -- 占位，与 CSP 机构费率展示口径一致；表头分「支付类型｜签约信息（费率）｜服务商可设定维度（下限、上限、客户端默认显示费率）」，费率数值按单位展示，百分比带 %、固定值与保底封顶金额带「元」。', '在机构费率信息中展示 D+1 产品权限、签约主体、收费方式和完整签约费率。', '产品权限状态与是否收费分列展示，不得通过费率字段推导产品是否开通。', '历史记录保留每次生效配置，切换收费方式或费率类型时新增记录并作废旧记录。'], callout: '机构签约费率、机构成本、商户实际费率分别存储；此页不直接修改商户费率。', demos: [['查看历史配置记录', 'demo-rate-history'], ['恢复百分比收费展示', 'demo-omp-percent']] },
  'omp-order': { title: '工单配置结果', context: 'OMP · 签约管理 · 工单详情', notes: ['工单主状态与自动配置子状态分开显示，签约完成后主状态为已完成。', '产品权限、签约费率、机构成本和协议归档分别保存配置结果。', '部分失败时保留成功项，失败项展示原因并提供幂等重试入口。'], callout: '机构成本入口尚未确认，原型仅展示自动配置结果，不新增成本维护入口。', demos: [['模拟机构成本配置失败', 'demo-config-fail'], ['重试失败配置项', 'demo-config-retry']] },
  'csp-esign': { title: '封装层签约页', context: '天阙封装签约页（新标签页）', notes: ['演示天阙封装层签约窗口：机构管理员在此完成电子签署。', '「完成签署」模拟封装层签约成功回执；「模拟签约失败」模拟签约失败后由原签约页重新获取新链接。'], callout: '原签约页保持「确认已完成签约」弹窗，由该窗口的签署结果驱动状态流转。', demos: [] },
  'omp-history': { title: '机构历史记录', context: 'OMP · 合作机构管理 · 机构列表 · 历史记录', notes: ['历史记录页面格式样式保持不变，仅把 D1结算收费 的「产品开通」「费率信息变更」工单变更写入现有记录。', '变更内容沿用现有文案格式展示，操作人沿用系统现有取值，只读。'], callout: '页面结构、字段与按钮不变，仅新增 D1结算收费 变更内容。', demos: [] },
  'omp-archive': { title: '档案管理-协议归档', context: 'OMP · 档案系统 · 档案管理', notes: ['「产品开通」「费率信息变更」签约完成后自动归档本次签约协议。', '一个工单签署 N 份协议生成 N 条记录；费率变更生成新协议时原协议作废。', '归档人固定 SYSTEM；甲方按签约主体；乙方个代取姓名、非个代取机构注册名称；期限取生成日至明年同日期-1；自动续约。'], callout: '银行账户服务协议为新增协议类型枚举，D+1 协议类型随正式模板确认后新增。', demos: [] }
};

D1.icons = {
  entry: '<path d="M4 5h16M4 12h16M4 19h10"/><path d="m17 16 3 3-3 3"/>',
  form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  approval: '<path d="M9 3h6l1 3h3v15H5V6h3l1-3Z"/><path d="m8 14 3 3 5-6"/>',
  sign: '<path d="M4 20h16M6 16 16 6l2 2L8 18l-4 1 2-3Z"/><path d="M14 4l2-2 4 4-2 2"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  archive: '<path d="M4 7h16v14H4zM3 3h18v4H3z"/><path d="M9 11h6"/>',
  rate: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  order: '<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  upload: '<path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 15v5h16v-5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  'biz-change': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.6" r="2.6"/><path d="M6.8 18a5.6 5.6 0 0 1 10.4 0"/>',
  'settle-change': '<circle cx="12" cy="12" r="9"/><path d="M8.4 7.5 12 12l3.6-4.5M12 12v5M9 13.4h6M9 16h6"/>',
  'rate-change': '<circle cx="12" cy="12" r="9"/><path d="m8.5 15.5 7-7"/><circle cx="9.4" cy="9.4" r="1.4"/><circle cx="14.6" cy="14.6" r="1.4"/>'
};

D1.icon = function (name, className = '') {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D1.icons[name] || D1.icons.info}</svg>`;
};
D1.tag = function (text = '本次新增') { return D1.reviewMode ? `<span class="change-tag">${text}</span>` : ''; };
D1.escape = function (value) { const div = document.createElement('div'); div.textContent = String(value ?? ''); return div.innerHTML; };
/* 费率值展示格式：去掉多余尾零并至少保留两位小数（0.1000→0.10、0.0100→0.01，0.1234 保留四位精度） */
D1.formatFeeNumber = function (value) {
  if (value === '' || value == null) return '';
  const text = String(value).trim();
  if (!/^\d+(?:\.\d+)?$/.test(text)) return text;
  const [integer, fraction = ''] = text.split('.');
  const significant = fraction.replace(/0+$/, '');
  const decimals = significant.length >= 2 ? significant : significant.padEnd(2, '0');
  return `${integer}.${decimals}`;
};
D1.hasRateType = function (fee, type) { return Array.isArray(fee.rateTypes) ? fee.rateTypes.includes(type) : fee.rateType === type; };
D1.d1RateTypesText = function (fee) { return Array.isArray(fee.rateTypes) ? fee.rateTypes.join('+') : (fee.rateType || ''); };

/* D1 费率矩阵工具：笔笔收/节假日收各一组，字段为 百分比/固定值/保底/封顶。
   旧结构（收费方式+费率类型单选）自动转换为矩阵，便于历史演示数据兼容。 */
D1.cloneRateMatrix = function (matrix) {
  return JSON.parse(JSON.stringify(matrix || D1.createOpenRateMatrix()));
};
D1.matrixFromFee = function (fee) {
  const matrix = D1.createOpenRateMatrix();
  const group = matrix[fee.chargeType];
  if (group) {
    group.percentage = D1.hasRateType(fee, '百分比') ? String(fee.rate ?? '0') : '0';
    group.fixed = D1.hasRateType(fee, '固定值') ? String(fee.fixedRate ?? '0') : '0';
    group.min = String(fee.min ?? '0');
    group.max = String(fee.max ?? '0');
  }
  return matrix;
};
D1.feeMatrix = function (fee) { return fee.rateMatrix || D1.matrixFromFee(fee); };
D1.RATE_METHODS = ['笔笔收', '节假日收'];
D1.groupIsEmpty = function (group) { return ['percentage', 'fixed', 'min', 'max'].every(key => !Number(group[key])); };
D1.matrixGroupText = function (group) {
  const parts = [];
  if (Number(group.percentage) > 0) parts.push(`${D1.formatFeeNumber(group.percentage)}%`);
  if (Number(group.fixed) > 0) parts.push(`${D1.formatFeeNumber(group.fixed)}元/笔`);
  return parts.length ? parts.join(' + ') : '0';
};
D1.feeText = function (fee) {
  const matrix = D1.feeMatrix(fee);
  return D1.RATE_METHODS.map(method => `${method} ${D1.matrixGroupText(matrix[method])}`).join('；');
};
D1.currentFee = function () { return D1.state.signType === 'change' ? D1.state.change : D1.state.open; };

/* 多选产品：按原 006-010 顺序展示，D1结算收费为新增项排在最后；D1 沿用 open 状态 */
D1.PRODUCTS = ['外卡', '翼支付', '白条分期', '订单支付', '智慧营销', '分账', '银行账户', 'D+1收费'];
/* 展示名称与内部标识解耦：全部页面统一展示为「D1结算收费」 */
D1.PRODUCT_LABELS = { 'D+1收费': 'D1结算收费', 'D+1结算': 'D1结算收费' };
D1.productDisplayName = function (name) { return D1.PRODUCT_LABELS[name] || name; };

/* 各产品开通字段与默认值：完全复原标准产品开通原图（006-010）
   fields: [key, 标签, 类型(number/select/none), 单位, 默认值, 是否必填, 子标签分组] */
D1.PRODUCT_SCHEMA = {
  '外卡': {
    band: '外卡费率',
    groups: [
      { sub: 'VISA', fields: [ { key: 'visaEdc', label: 'EDC', unit: '%', value: '1.85', redLine: 1.85 }, { key: 'visaDcc', label: 'DCC', unit: '%', value: '1', redLine: 1 } ] },
      { sub: 'MC', fields: [ { key: 'mcEdc', label: 'EDC', unit: '%', value: '1.85', redLine: 1.85 }, { key: 'mcDcc', label: 'DCC', unit: '%', value: '1', redLine: 1 } ] },
      { sub: 'JCB', fields: [ { key: 'jcbEdc', label: 'EDC', unit: '%', value: '3', redLine: 3 } ] },
      { sub: '', fields: [ { key: 'aeOther', label: 'AE-非酒店', unit: '%', value: '1', redLine: 1 } ] },
      { sub: '特殊行业费率', collapse: true, fields: [ { key: 'spVisaEdc', label: 'VISA', unit: '%', value: '3', redLine: 3 }, { key: 'spMcEdc', label: 'MC', unit: '%', value: '3', redLine: 3 }, { key: 'spAeHotel', label: 'AE-酒店', unit: '%', value: '3', redLine: 3 } ] }
    ]
  },
  '翼支付': {
    band: '翼支付费率',
    groups: [ { sub: '翼支付', fields: [ { key: 'debit', label: '借记卡', unit: '%', value: '0.21', redLine: 0.21 }, { key: 'credit', label: '贷记卡', unit: '%', value: '0.21', redLine: 0.21 } ] } ]
  },
  '白条分期': {
    band: '白条分期开通',
    groups: [ { sub: '', fields: [ { key: 'baitiao', label: '白条分期费率', unit: '%', value: '0.54', redLine: 0.52 } ] } ]
  },
  '订单支付': {
    band: '订单支付',
    groups: [ { sub: '', fields: [ { key: 'order', label: '订单支付费率', unit: '%', value: '0.1', redLine: 0.07 } ] } ]
  },
  '智慧营销': {
    band: '智慧营销',
    groups: [ { sub: '', fields: [ { key: 'marketing', label: '智慧营销费率', unit: '%', value: '0.23', redLine: 0.23 } ] } ]
  },
  '分账': {
    band: '分账',
    groups: [ { sub: '', fields: [
      { key: 'orderSplit', label: '订单分账服务费', unit: '%', value: '0' },
      { key: 'orderSplitMin', label: '订单分账服务费保底值', unit: '元', value: '0' },
      { key: 'orderSplitMgr', label: '订单分账资金管理费', unit: '%', value: '0' },
      { key: 'balSplit', label: '余额分账服务费', unit: '%', value: '0' },
      { key: 'balSplitMin', label: '余额分账服务费保底值', unit: '元', value: '0' },
      { key: 'balSplitMgr', label: '余额分账资金管理费', unit: '%', value: '0' }
    ] } ]
  },
  '银行账户': {
    band: '银行账户',
    groups: [
      { sub: '中信', fields: [ { key: 'citicIn', label: '随行付入金服务费', unit: '%', value: '0.01', redLine: 0.01 }, { key: 'citicNonIn', label: '非随行付入金服务费', unit: '%', value: '0.05', redLine: 0.05 }, { key: 'citicWithdraw', label: '提现服务费', unit: '%', value: '0.05', redLine: 0.05 } ] },
      { sub: '网商', fields: [ { key: 'mybankWithdraw', label: '提现服务费', unit: '%', value: '0.07', redLine: 0.07 }, { key: 'mybankCashier', label: '收银台支付服务费', unit: '%', value: '0.2', redLine: 0.2 } ] }
    ]
  }
};

/* 初始化某产品的费率状态（把 schema 拍平成 key->value，另存 material） */
D1.buildProductFee = function (name) {
  const schema = D1.PRODUCT_SCHEMA[name];
  const fee = { material: false };
  if (!schema) return fee;
  schema.groups.forEach(g => g.fields.forEach(f => { fee[f.key] = f.value; }));
  return fee;
};

D1.productFee = function (name) {
  if (name === 'D+1收费') return D1.state.open;
  if (!D1.state.productFees[name]) D1.state.productFees[name] = D1.buildProductFee(name);
  return D1.state.productFees[name];
};

/* 找出某产品所有低于红线的费率字段（按配置表逐字段红线，无红线的产品如分账不触发） */
D1.lowRateFields = function (name) {
  const schema = D1.PRODUCT_SCHEMA[name];
  if (!schema) return [];
  const fee = D1.productFee(name);
  const result = [];
  schema.groups.forEach(g => g.fields.forEach(f => {
    if (f.unit === '%' && f.redLine !== undefined && fee[f.key] !== '' && fee[f.key] !== undefined && Number(fee[f.key]) < f.redLine) {
      result.push({ key: f.key, label: (g.sub ? g.sub + ' ' : '') + f.label, value: fee[f.key], unit: f.unit });
    }
  }));
  return result;
};
