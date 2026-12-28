'use strict';
const defaultCase = 'learning';
function study(L) {
  return {
    topic: L('02　控制算法验证','02　Controller validation'),
    title: L('机电液复合学习','Composite learning in electrohydraulics'),
    question: L('参考运动停止后，历史数据能否继续改善动力学预测？接触后，如何为钻头和铲斗选择法向刚度？','Can history improve predictions at rest? How does normal stiffness affect drilling and grading?'),
    observation: L('对照结果','Comparison')
  };
}

// Time knots pair the edited video clock with simulation time.
// Each metric selects columns of the public trace, with fixed ticks for comparison.
function cases(L) {
  const cl = [L('复合学习','Composite'), L('关闭历史项','History off')];
  const force = L('法向载荷','Normal load');
  const stiffness = ['5.2 kN/m','3.2 kN/m'];
  return {
    learning: {
      name:L('自由空间学习','Free motion'),map:[[4,0],[16,9]],
      plots:[
        {title:L('力矩预测','Torque RMS'), unit:'N·m', labels:cl,first:3,ticks:[0.0001,0.001,0.01,0.1,1,10,100],log:true},
        {title:L('参数误差','Parameter error'), unit:'%',labels:cl,ticks:[0.01,0.1,1,10],log:true}
      ],
      events:[[0,L('闭环起点','Closed loop')],[2.4,L('开始停驻','Dwell')],[4,L('结束停驻','Resume')],[4.942,L('首次接触','Contact')]],
      band:[2.4,4],
      result:L('停驻期间，复合学习组的独立验证力矩预测 RMS 从 0.1353 降至 0.00759 N·m，对照组保持在约 10.192 N·m。','During the dwell, held-out torque RMS error fell from 0.1353 to 0.00759 N·m with composite learning. The control stayed near 10.192 N·m.'),
      note:L('前 4 秒为独立无载采集。阴影是闭环停驻段，对照组仅关闭历史项。参数曲线表示缩放后的相对误差。','The first 4 video seconds show a separate unloaded run. Shading marks the closed-loop dwell. Only the history term is disabled in the control. Parameter error is relative and scaled.')
    },
    balance: {
      name:L('墙面力平衡','Wall equilibrium'), map:[[0,0],[12,9]],
      plots:[{title:L('力平衡残差范数','Force residual norm'),unit:'N',labels:cl,ticks:[0,7,14,21,28]}],
      events:[[3.13,L('接触附近','Near contact')],[8,L('统计窗口','Final window')]],band:[8,9],
      result:L('最后 1 s，复合学习组的力平衡残差 RMS 为 0.221 N，关闭历史项时为 5.428 N。','In the final second, force balance RMS residual was 0.221 N with learning and 5.428 N without the history term.'),
      note:L('曲线表示各时刻的残差范数，阴影标出计算 RMS 的时间窗。','The trace shows the instantaneous residual norm. Shading marks the RMS evaluation window.')
    },
    drill: {
      name:L('水平地面钻孔','Ground drilling'),map:[[0,0],[3.75,3.75],[6.75,3.87],[12,9]],
      plots:[{title:force,unit:'N',labels:stiffness,ticks:[0,700,1400,2100,2800]}],
      events:[[3.786,L('高刚度破层','Stiffer')],[3.8175,L('再接触峰值','Recontact peak')],[4.343,L('低刚度破层','Softer')]],
      band:[3.786,4.343],
      result:L('将法向刚度由 3.2 提至 5.2 kN/m，钻头提前 0.557 s 触发破层。','Raising normal stiffness from 3.2 to 5.2 kN/m triggered breakthrough 0.557 s earlier.'),
      note:L('破层采用阈值退让模型。冲击峰值对仿真步长敏感，短片在首次破层附近放慢。','Breakthrough uses a threshold model. The peak depends on the simulation step. The first event is shown in slow motion.')
    },
    slope: {
      name:L('铲斗刷坡','Bucket grading'),map:[[0,0],[12,9]],
      plots:[{title:force,unit:'N',labels:[...stiffness].reverse(),ticks:[0,125,250,375,500]}],
      events:[[3,L('接近土堆','Approach')],[6,L('刷坡','Grading')],[8,L('保持','Hold')]],
      result:L('将法向刚度由 5.2 降至 3.2 kN/m，保持力由 471.5 降至 328.3 N。','Lowering normal stiffness from 5.2 to 3.2 kN/m reduced the holding force from 471.5 to 328.3 N.'),
      note:L('两组切向位置误差 RMS 均小于 0.02 mm。梯形土堆以等效法向负载表示。','Tangential RMS error stayed below 0.02 mm in both runs. The trapezoidal mound uses an equivalent normal load.')
    }
  };
}
