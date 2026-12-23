// Pragyan, 23 August – 2 September 2023. East/north metres read from
// Stooke's 5 m grids, Figs. 2 and 3. Tenths preserve the shape of turns.
// The reconstruction starts at the foot of Vikram's original south ramp.
(()=>{
  // The catalog uses Vikram after the hop. The published positions give
  // pre-hop (-69.373450, 32.319845) minus post-hop (-69.373464, 32.319811)
  // on the lunar sphere. Use the numerical pair, whose latitude change
  // disagrees with the northward direction described in the paper's text.
  const fromLanding=points=>points.map(([e,n])=>[e+.363,n+.425]);
  const parked=trailPoint('chandra3','pragyan');
  const yaw=59*Math.PI/180;
  const front=[parked[0]+.352*Math.sin(yaw),parked[1]+.352*Math.cos(yaw)];
  // Separate reversals so the wheel strips never twist through a U-turn.
  const south=fromLanding([[0,-3],[0,-3.7],[-.1,-6.1],[.7,-9.7],[.8,-10.3],[.8,-12.1]]);
  const returning=south.slice(2).reverse();
  const test=fromLanding([[-.1,-6.1],[.2,-6.7],[3.5,-8.7]]);
  const west=fromLanding([
    // Offset traction test return and departure to the west, Fig. 3.
    [3.5,-8.7],[1.3,-6.7],[.6,-6.4],[-.2,-6.3],[-1.3,-6.3],[-1.7,-5.6],
    [-2.5,-6],[-5.8,-7.6],[-7.7,-7.3],
    // Approximate link across the gap between detailed maps, constrained
    // by the APXS station corridor in Fig. 1 and ISRO's OHRC overlay.
    [-11.4,-6.2],[-17,-6.1],[-23,-5.6],
    // Fig. 2, including the excursion west of crater B on 30–31 August.
    [-23.9,-4.6],[-24.7,-4.3],[-25.6,-3.8],[-26.5,-3.7],[-27.2,-3.7],
    [-27.7,-3.5],[-29.6,-4.6],[-32.4,-4.9],[-36.2,-4.1],[-37.5,-2.5],
    [-38.5,-2.3],[-39.8,-1.2],[-40.3,-.4],[-40.3,.2],[-40.2,.6],[-39.8,.9],[-39.3,1.1]
  ]);
  const loop=fromLanding([[-39.3,1.1],[-39.7,.7],[-39.9,.3],[-39.8,-.2],[-39.7,-.5],[-38.9,-.3]]);
  const reverse=fromLanding([[-38.9,-.3],[-39.8,-.7]]);
  const approach=fromLanding([
    [-39.8,-.7],[-39,-1.2],[-37.8,-1],[-36.5,-.8],[-36.3,-2.2],
    [-35.8,-3],[-35.2,-3.4],[-34.4,-3.4],[-34,-3.2],[-33.6,-2.9],[-33.2,-2.4],
    [-32.8,-1.9],[-32.7,-1.5],[-32.4,-.9],[-32.4,.3],
    // The dashed section on the northeast approach is inferred.
    [-31.2,1.6],[-30.6,2.2],[-30.1,2.9],[-28.9,4.2],[-27.5,5.9],[-26.6,8.2],[-25.8,11]
  ]);
  registerTrails({
    mission:'chandra3',kind:'wheels',
    refs:[
      ['P. J. Stooke · Pragyan traverse analysis, figures 1–3','https://www.hou.usra.edu/meetings/lpsc2025/pdf/1025.pdf#page=2'],
      ['ISRO · APXS sampling locations, figure 3','https://www.isro.gov.in/media_isro/pdf/APXS_CH3.pdf#page=3'],
      ['The Astrophysical Journal · Vikram before and after the hop','https://doi.org/10.3847/1538-4357/ae5228'],
      ['LPSC · Pragyan wheel impressions, figure 4','https://www.hou.usra.edu/meetings/lpsc2024/pdf/1180.pdf#page=2']
    ],
    note:'Pragyan drove south from Vikram’s original ramp, then west and north to park. The crossing between craters and part of the final approach are inferred. Track details are illustrative.',
    paths:[south,returning,test,west,loop,reverse,[...approach,parked,front]]
  });
})();
