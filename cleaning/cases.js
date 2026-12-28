'use strict';
const defaultCase = 'path';
function study(L) {
  return {
    topic: L('01　清扫作业表现','01　Cleaning performance'),
    title: L('液压清扫与接触控制','Hydraulic cleaning and contact control'),
    question: L('滚刷从竖墙转入斜坡时，能否保持稳定接触？颗粒黏附强度如何影响清除量？','Can the brush maintain contact through a change of slope? How does adhesion affect removal?'),
    observation: L('作业表现','Task performance')
  };
}

// Time knots pair the edited video clock with simulation time.
// Each metric selects columns of the public trace, with fixed ticks for comparison.
function cases(L) {
  const force = L('法向载荷','Normal load');
  return {
    wall: {
      name:L('直墙接触','Wall contact'), map:[[0,0],[4,1.2],[8,3],[12,8]],
      plots:[{title:force, unit:'N', labels:[L('标称','Nominal'),L('软质','Soft'),L('硬质','Hard')], ticks:[0,375,750,1125,1500]}],
      events:[[1.2,L('加载','Loading')],[3,L('保持','Hold')],[7.5,L('统计窗口','Final window')]],
      band:[7.5,8],
      result:L('最后 0.5 s 内，软质、标称和硬质墙面的平均保持力分别为 524.41、909.98 和 1359.75 N。','Mean loads over the final 0.5 s were 524.41 N, 909.98 N and 1359.75 N for soft, nominal and hard walls.'),
      note:L('三个预设同时改变了刚度和初始间隙，两者都会影响加载过程。','The presets vary both stiffness and initial clearance. Both affect loading.')
    },
    path: {
      name:L('竖墙接斜坡','Wall to slope'), map:[[0,0],[5,8.25],[9,10.25],[13,12.25],[17,19]],
      plots:[
        {title:L('法向','Normal'), unit:'N', labels:[force],ticks:[0,250,500,750,1000]},
        {title:L('法向放大','Zoom'), unit:'N', labels:[L('法向载荷 · 904–914 N','Load · 904–914 N')],ticks:[904,906,908,910,912,914],zoom:true},
        {title:L('切向','Tangential'), unit:'mm', labels:[L('切向位置误差','Tangential error')], ticks:[-32,-24,-16,-8,0,8]}
      ],
      events:[[8.25,L('进入过渡','Entry')],[10.25,L('转坡中点','Midpoint')],[12.25,L('下部斜坡','Slope')]],
      band:[8.25,12.25],
      result:L('1.2 m 扫掠段内，法向载荷为 905.49–912.52 N，切向位置误差 RMS 为 20.88 mm。','During the 1.2 m sweep, normal load stayed within 905.49–912.52 N. Tangential position RMS error was 20.88 mm.'),
      note:L('阴影标出竖墙到 20° 斜坡的过渡段。切换至切向误差，观察滚刷在下坡段的跟踪滞后。','The shaded interval marks the transition to a slope 20° from vertical. Switch to tangential error to see the lag on the slope.')
    },
    particles: {
      name:L('黏附颗粒','Adhesive particles'), map:[[0,0],[8,8]],
      plots:[{title:L('累计清除','Particles cleared'),unit:L('颗','count'),labels:['2.4 N','5.2 N'], ticks:[0,30,60,90,120],step:true}],
      events:[[2,L('前段','Early')],[4,L('中段','Midpoint')],[8,L('最终计数','Final count')]],
      result:L('120 颗颗粒中，2.4 N 组清除 108 颗，5.2 N 组清除 96 颗。','Of 120 particles, 108 crossed the counting plane at 2.4 N and 96 at 5.2 N.'),
      note:L('短片展示独立直墙试验中的 2.4 N 组。颗粒脱落并越过计数面后才计入清除量。','The clip shows the 2.4 N threshold in a separate wall trial. Detached particles count only once they cross the measurement plane.')
    }
  };
}
