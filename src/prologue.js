// Mantis inspection sequence. Timecodes use the source clip clock, in seconds.
const film=(()=>{
 const snd=$('mantisAudio'),skip=$('skipFilm'),sub=$('dialogue'),hold=$('filmHold'),direct=$('direct');
 const cues=[
  [452.15,453.74,1,'这东西的分子……'],[453.78,455.52,1,'被牢牢地钉死了。'],[456.18,457.85,1,'连振动都没有。'],
  [459.72,461.99,1,'只有一种可能。'],[463.07,464.15,2,'难道是……'],[464.16,465.76,2,'强互作用力材料？'],
  [466.15,467.32,1,'是的。'],[467.5,470.77,1,'它的强度比太阳系中最坚固的物质'],[470.94,472.88,1,'还要高出百倍。'],
  [473.52,475.61,2,'那……那它来干什么？'],[478.72,479.92,1,'快跑。'],[483.03,484.57,1,'傻孩子们，'],[484.62,485.82,1,'快跑啊！']
 ];
 const envelope=[4, 12, 18, 20, 21, 24, 23, 24, 23, 24, 24, 26, 22, 23, 26, 28, 26, 23, 19, 20, 33, 83, 133, 246, 407, 532, 507, 538, 529, 456, 382, 361, 333, 368, 336, 107, 103, 427, 1230, 847, 546, 434, 363, 183, 618, 450, 417, 261, 363, 1206, 1246, 555, 353, 468, 569, 865, 1158, 894, 532, 422, 345, 158, 202, 1362, 1111, 648, 375, 402, 396, 432, 658, 652, 578, 344, 199, 112, 85, 100, 53, 95, 114, 85, 90, 92, 110, 565, 474, 674, 579, 454, 474, 436, 779, 653, 667, 605, 594, 476, 568, 581, 426, 495, 356, 427, 483, 131, 903, 693, 265, 222, 188, 562, 1411, 1427, 1167, 1106, 432, 301, 366, 342, 375, 602, 755, 637, 571, 237, 103, 114, 97, 74, 91, 97, 53, 43, 69, 96, 153, 203, 245, 254, 310, 310, 295, 258, 323, 215, 176, 117, 77, 62, 74, 66, 57, 62, 63, 79, 126, 266, 478, 445, 629, 778, 836, 196, 169, 1524, 1274, 709, 613, 251, 209, 256, 723, 903, 441, 267, 278, 366, 204, 1232, 653, 431, 533, 436, 773, 943, 766, 607, 859, 506, 463, 460, 328, 270, 124, 84, 58, 38, 45, 46, 50, 36, 31, 37, 41, 38, 36, 26, 32, 31, 36, 62, 78, 148, 192, 264, 321, 367, 458, 362, 341, 314, 419, 440, 386, 411, 399, 439, 437, 383, 384, 414, 314, 291, 310, 319, 339, 254, 257, 253, 223, 199, 201, 177, 162, 150, 120, 111, 92, 73, 71, 42, 32, 30, 24, 23, 23, 26, 29, 32, 39, 37, 38, 48, 127, 301, 852, 831, 929, 926, 913, 810, 754, 824, 793, 637, 536, 584, 486, 472, 452, 430, 447, 495, 561, 220, 130, 1034, 1490, 1113, 631, 578, 564, 594, 373, 441, 408, 387, 418, 357, 477, 761, 492, 279, 1044, 810, 377, 163, 157, 657, 1248, 902, 741, 781, 566, 243, 645, 1124, 823, 704, 611, 229, 205, 133, 75, 33, 25, 30, 29, 27, 30, 52, 34, 32, 32, 32, 30, 29, 30, 33, 30, 29, 20, 21, 22, 21, 32, 58, 56, 45, 39, 41, 42, 40, 42, 42, 34, 31, 30, 30, 40, 39, 41, 44, 111, 546, 1180, 1108, 777, 1251, 2240, 1343, 808, 710, 375, 859, 995, 1274, 1140, 1943, 2572, 1475, 561, 188, 321, 417, 165, 89, 63, 87, 87, 33, 25, 25, 27, 28, 36, 1732, 1663, 1577, 1109, 900, 876, 469, 233, 120, 144, 200, 569, 506, 247, 572, 745, 839, 298, 419, 802, 752, 785, 324, 713, 966, 1000, 1028, 727, 744, 838, 347, 173, 77, 84, 43, 26, 24, 22, 17, 12, 12, 13, 13, 12, 12, 13, 13, 16, 22, 23, 21, 21, 22, 21, 22, 30, 27, 24, 43, 213, 948, 1429, 1559, 1180, 696, 655, 598, 447, 128, 569, 741, 713, 806, 956, 906, 972, 821, 603, 568, 330, 203, 160, 129, 121, 94, 97, 71, 52, 50, 42, 37, 36, 30, 26, 31, 29, 33, 35, 38, 33, 32, 35, 43, 549, 753, 847, 522, 613, 425, 507, 505, 754, 1490, 1228, 568, 547, 461, 412, 260, 158, 647, 449, 456, 400, 183, 175, 588, 460, 518, 191, 637, 973, 1104, 1086, 720, 464, 667, 403, 385, 1023, 1169, 825, 652, 528, 297, 497, 423, 319, 165, 627, 852, 606, 774, 436, 313, 843, 1480, 786, 750, 681, 343, 180, 192, 501, 510, 506, 199, 605, 410, 271, 175, 216, 315, 477, 425, 93, 1613, 1295, 701, 709, 732, 567, 129, 107, 83, 77, 99, 121, 130, 126, 154, 246, 270, 275, 246, 217, 208, 189, 138, 111, 142, 138, 144, 510, 1199, 1342, 1316, 1316, 1087, 882, 918, 965, 670, 706, 910, 597, 394, 150, 751, 1045, 605, 769, 555, 283, 1633, 850, 450, 515, 200, 130, 632, 902, 1233, 897, 1114, 1145, 779, 232, 141, 1007, 935, 810, 767, 555, 339, 164, 89, 119, 145, 117, 96, 88, 149, 160, 111, 88, 130, 154, 142, 103, 89, 179, 233, 228, 164, 174, 151, 124, 132, 136, 105, 124, 114, 101, 93, 81, 108, 105, 78, 68, 146, 741, 1331, 729, 194, 138, 138, 103, 70, 112, 181, 126, 83, 79, 154, 118, 100, 84, 158, 244, 262, 227, 187, 149, 176, 587, 833, 802, 287, 758, 857, 1254, 701, 899, 724, 511, 1408, 1426, 1013, 980, 662, 313, 375, 1064, 1352, 649, 387, 204, 184, 193, 203, 337, 323, 243, 142, 207, 355, 400, 334, 216, 179, 140, 128, 120, 133, 152, 195, 161, 111, 141, 271, 247, 148, 147, 316, 345, 278, 268, 207, 185, 163, 531, 1167, 1221, 1319, 985, 318, 193, 508, 746, 811, 605, 469, 377, 328, 305, 209, 197, 183, 176, 156, 146, 201, 278, 164, 132, 212, 319, 255, 137, 208, 329, 386, 302, 300, 241, 223, 222, 199, 189, 209, 253, 249, 187, 224, 268, 314, 240, 212, 245, 389, 455, 367, 275, 334, 357, 334, 290, 286, 373, 481, 383, 319, 324, 377, 340, 312, 342, 368, 430, 377, 337, 382, 410, 390, 348, 717, 1401, 954, 1248, 1640, 440, 881, 1401, 1892, 1217, 1101, 1350, 1288, 893, 384, 345, 324, 281, 280, 287, 311, 301, 280, 252, 259, 260, 248, 250, 238, 267, 242, 222, 202, 223, 235, 199, 188, 182, 226, 274, 197, 178, 189, 259, 213, 165, 155, 209, 246, 235, 228, 200, 186, 206, 176, 151, 149, 165, 203, 175, 165, 174, 210, 261, 148, 183, 196, 244, 216, 178, 183, 224, 222, 166, 168, 173, 229, 188, 168, 161, 202, 242, 184, 165, 160, 188, 216, 186, 168, 182, 223, 196, 157, 163, 189, 195, 178, 137, 134, 176, 170, 136, 142, 166, 195, 168, 134, 119, 169, 186, 154, 119, 130, 175, 209, 233, 167, 178, 202, 212, 211, 163, 260, 265, 286, 320, 275, 298, 301, 474, 567, 1448, 1903, 2448, 2151, 2068, 1856, 1027, 1250, 1149, 1149, 1443, 1797, 1992, 1832, 1766, 2070, 2043, 1578, 1301, 1245, 1084, 1832, 2534, 1159, 721, 608, 1267, 1376, 1362, 781, 431, 371, 330, 386, 422, 452, 442, 457, 450, 458, 499, 476, 460, 484, 513, 492, 524, 644, 2171, 1657, 1068, 1373, 1485, 1416, 1794, 1890, 1632, 2506, 2750, 2487, 2383, 2459, 2536, 2791, 2980, 2642, 3173, 2832, 1118, 1394, 1350, 1379, 1400, 1416, 1122, 1104, 1048, 882, 758, 731, 857, 819, 841, 858, 776, 824, 720, 576, 601, 532, 493, 443, 410, 389, 354, 419, 423, 387, 346, 243, 254, 166, 165, 157, 117, 145, 125, 115, 103, 92, 89, 75, 65, 60, 68, 53, 39, 31, 27, 59, 11, 6, 1, 0];
 const first=451,release=485.78;
 let playing=false,pausedFilm=false,fallback=false,clock=first,stage=null,stamp=0;
 function createStage(){
  const set=new T.Scene(),eye=new T.PerspectiveCamera(40,1,.02,36);
  set.background=C(0x060e1b);set.fog=new T.FogExp2(0x091829,.133);
  const matte=(color)=>metal(color,0x121419,14);
  const ivory=matte(0xd7dfe3),ash=matte(0x96a6b3),titan=matte(0x546271),navy=matte(0x1b283b),
    lic=matte(0x0d121d),red=matte(0xf2511d),lapis=matte(0x155fb7),mint=basic(0x70ffda),
    bronze=metal(0xd88f48),amber=basic(0xffa24f),ice=basic(0xd3f7ff);
  const glass=basic(0x75d3fe,{transparent:true,opacity:.045,depthWrite:false,blending:T.AdditiveBlending}),
   gleam=basic(0xb4eafa,{transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending});
  const m=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d);
  const pane=tex(512,320,c=>{
   c.fillStyle='#051c25';c.fillRect(0,0,512,320);
   c.strokeStyle='#1a716d';c.lineWidth=1;
   for(let i=0;i<512;i+=20){c.strokeRect(i,0,1,320);c.strokeRect(0,i,512,1)}
   c.fillStyle='#84ffde';c.font='bold 20px monospace';c.fillText('STM   /   SURFACE SCAN',25,37);
   c.fillStyle='#efbc66';c.fillText('10 000 000 ×',339,37);
   c.strokeStyle='#59fbd4';c.lineWidth=3;c.strokeRect(12,12,488,296);
   for(let j of [26,55,85,102]){c.beginPath();c.arc(145,170,j,.25,j===102?4.75:6.49);c.stroke()}
   c.fillStyle='#8affdf';c.fillRect(39,167,214,2);c.fillRect(144,71,2,202);
   c.font='bold 22px monospace';c.fillText('ΔZ   0.000 nm',286,149);c.fillText('RMS  0.000',286,201);
   c.fillRect(281,101,191,2);for(let i=0;i<17;i++)c.fillRect(287+i*11,256,6,i%4?10:20)
  });
  const screen=basic(0xffffff,{map:pane});
  // Hand-painted block texture, with baked socket and helmet shading.
  function faceTexture(old){
   return tex(256,256,c=>{
    const g=c.createRadialGradient(128,121,30,128,121,181);
    g.addColorStop(0,old?'#edaf8b':'#df9d72');g.addColorStop(.8,old?'#c88669':'#b87450');g.addColorStop(1,'#693e34');
    c.fillStyle=g;c.fillRect(0,0,256,256);
    const tile=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x*8,y*8,w*8,h*8)};
    for(let x=0;x<32;x++)for(let y=0;y<32;y++)tile(x,y,1,1,(x*y+3*x+y)%7<3?'#fff9e509':'#34160809');
    for(let s of [6,19]){
     tile(s-1,11,9,5,'#38181e33');tile(s,15,7,2,'#792d2530');tile(s+1,17,5,.36,'#5f292535');
     tile(s,18,7,1.5,'#ffbe8924')
    }
    tile(14,19,4,.55,'#80322c38');tile(12,21,8,2,'#66262030');
    if(old){
     for(let y of [6.8,8])tile(12,y,9,.25,'#84463359');
     for(let x=0;x<32;x++)for(let y=20;y<32;y++){
      const a=Math.abs(x-15.5);
      if(y>27-a*.37||a>14||a<5&&y<22||a<2&&y>23)
       tile(x,y,1,1,['#756962','#928279','#80726a','#ac9d8f','#9f8f84'][(17*x+23*y+x*y)%5])
     }
    }
    const shade=c.createLinearGradient(0,0,0,95);
    shade.addColorStop(0,'#120b10bb');shade.addColorStop(1,'#0c080800');c.fillStyle=shade;c.fillRect(0,0,256,95)
   })
  }
  function crew(id,x,y,z,yaw){
   const old=id===1,root=group(set,x,y,z),torso=group(root,0,-1.12,0);
   const neck=group(torso,0,.79,0),head=group(neck,0,.49,0),helmet=group(head),suit=group(torso);
   const skin=matte(old?0xc18d71:0xc7845e),hair=old?[matte(0x898689),matte(0xaaa7a2),matte(0xcdc9c0)]:[matte(0x120e12),matte(0x211c21),matte(0x363030)];
   m(helmet,skin,0,0,-.02,.85,.84,.79);
   plate(helmet,new T.MeshPhongMaterial({map:faceTexture(old),specular:0x090807}),0,0,.38,.852,.85);
   for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
    let idx=Math.abs(j*7+k*3+j*k)%9;
    m(helmet,hair[idx<2?0:idx>6?2:1],j*.083,.421+(idx%3)*.008,k*.083,.084,.084,.084)
   }
   for(let k=-5;k<=5;k++){
    const h=old?(Math.abs(k)>4?.215:Math.abs(k)<1?.153:.074):.13+((k+6)%3)*.038;
    m(helmet,hair[(k+6)%3],k*.082,.46-h/2,.381,.083,h,.099)
   }
   m(helmet,hair[0],0,.088,-.399,.891,.652,.097);
   for(const s of [-1,1]){
    for(let j=-3;j<=3;j++){
     let h=.47-j*.038+.09*Math.cos(j*2);
     m(helmet,hair[(j+3)%3],s*.427,.432-h/2,j*.11,.038,h,.111)
    }
    m(helmet,navy,s*.453,.018,-.175,.08,.88,.57);
    for(let j=0;j<3;j++)m(helmet,j%2?titan:ash,s*.499,.334-j*.287,-.171,.071,.279,.57);
    m(helmet,lic,s*.525,.13,-.145,.069,.303,.309);m(helmet,bronze,s*.566,.13,-.145,.019,.22,.23);
    m(helmet,navy,s*.585,.13,-.145,.026,.162,.16);
    for(let j=-1;j<2;j++)m(helmet,ice,s*.6,.123+j*.029,-.15,.01,.009,.081);
    m(helmet,titan,s*.477,0,.466,.024,.96,.026);
    m(helmet,ivory,s*.47,.331,.478,.012,.24,.012);
    m(helmet,glass,s*.472,0,.16,.012,.91,.591);
    m(helmet,gleam,s*.447,.018,.482,.005,.85,.004)
   }
   m(helmet,ash,0,.483,-.024,1.023,.058,.931);
   m(helmet,navy,0,.46,.452,.99,.041,.082);
   m(helmet,ivory,0,.479,.47,1,.014,.053);
   m(helmet,navy,0,-.441,0,1.058,.073,1.031);
   m(helmet,ash,0,-.475,.005,1.103,.041,1.089);
   m(helmet,titan,0,-.413,.484,.187,.107,.08);
   m(helmet,glass,0,0,.484,.93,.89,.005);
   m(helmet,gleam,0,.426,.49,.913,.009,.005);
   for(let i=0;i<3;i++)m(helmet,gleam,-.368+i*.033,.339,.491,.013,.108,.004).rotation.z=-.58;
   const eyes=[];
   for(const s of [-1,1]){
    const socket=group(head,s*.189,.052,.385);
    m(socket,matte(0xfbf2de),0,0,0,.196,.086,.012);
    m(socket,matte(0x7c4838),0,.046,.004,.201,.011,.014);
    const iris=group(socket,0,0,.009);
    m(iris,lic,0,0,0,.076,.086,.007);m(iris,ice,-.014,.015,.005,.014,.016,.002);
    const brow=m(head,old?matte(0x635955):lic,s*.19,.15,.397,.243,.041,.026);
    eyes.push({s,iris,brow,socket})
   }
   const mouth=m(head,matte(0x351119),0,-.16,.388,.17,.016,.01);
   const teeth=m(head,ivory,0,-.153,.395,.149,.01,.006);
   // Suit plates, seals, harness, portable life support and articulated gloves.
   m(suit,titan,0,.394,0,.79,.902,.464);
   m(suit,ivory,0,.52,0,.869,.664,.511);
   m(suit,ash,0,.07,0,.841,.179,.519);
   m(suit,navy,0,.66,.273,.598,.305,.078);
   m(suit,ash,0,.664,.318,.389,.154,.034);
   m(suit,titan,0,.35,.294,.648,.237,.09);
   m(suit,navy,0,.36,.349,.482,.087,.039);
   for(let j=-1;j<2;j++)m(suit,[lapis,ice,red][j+1],j*.133,.36,.382,.106,.059,.044);
   m(suit,navy,0,.386,-.386,.873,1.145,.391);
   m(suit,ash,0,.395,-.574,.827,1.055,.151);
   for(const s of [-1,1]){
    m(suit,navy,s*.317,.455,.27,.061,.756,.043);
    m(suit,ivory,s*.247,.356,-.645,.253,1.147,.175);
    for(let j=0;j<3;j++)m(suit,titan,s*.247,.781-j*.383,-.739,.291,.07,.06);
    m(suit,ice,s*.25,.73,-.782,.151,.032,.022)
   }
   const arms=[],legs=[];
   for(const s of [-1,1]){
    const arm=group(torso,s*.557,.701,0),elbow=group(arm,0,-.488,0);
    m(arm,ash,0,-.2,0,.303,.53,.405);m(arm,ivory,0,-.012,0,.324,.253,.421);
    m(arm,lapis,0,.055,0,.338,.111,.439);
    m(arm,old?red:titan,0,-.043,0,.34,.087,.442);
    m(arm,navy,0,-.419,0,.316,.103,.411);
    m(elbow,ivory,0,-.175,0,.309,.428,.361);
    m(elbow,titan,0,-.308,0,.32,.085,.38);
    m(elbow,navy,0,-.465,0,.282,.223,.318);m(elbow,ash,0,-.534,0,.264,.086,.289);
    m(elbow,navy,-s*.147,-.464,.098,.096,.161,.109);
    const leg=group(root,s*.211,-1.098,0);
    m(leg,ash,0,-.51,0,.382,1,.442);m(leg,titan,0,-.555,.049,.394,.202,.445);
    m(leg,navy,0,-1.007,.058,.406,.27,.57);m(leg,ivory,0,-.84,0,.407,.117,.447);
    arms.push({s,arm,elbow});legs.push(leg)
   }
   let pad=group(torso,0,.42,.765);
   m(pad,lic,0,0,0,.813,.504,.046);m(pad,bronze,0,.244,0,.823,.034,.069);
   for(const s of [-1,1])plate(pad,screen,0,0,.026*s,.757,.442).rotation.y=s<0?pi:0;
   const wash=add(torso,new T.PointLight(0x58ffdf,.27,1.45),0,.59,.742);
   batch(helmet);batch(suit);
   return {id,x,y,z,yaw,root,torso,neck,eyes,arms,legs,pad,wash,mouth,teeth}
  }
  const professor=crew(1,0,0,0,0),student=crew(2,-1.83,-.1,-.91,.83),other=crew(3,1.72,-.14,-1.22,-.72);
  const cast=[professor,student,other];
  const room=group(set),bay=body.clone();room.add(bay);bay.rotation.y=pi;bay.position.set(0,-.34,5.65);bay.scale.set(1.28,1.28,2.12);
  const wall=group(set);
  for(let j=-3;j<=3;j++){
   m(wall,navy,j*1.29,.1,-5.77,1.27,8,.26);
   for(let k=-2;k<=2;k++){
    m(wall,titan,j*1.29,k*1.5,-5.618,1.195,1.43,.081);
    m(wall,navy,j*1.29,k*1.5,-5.563,1.059,1.297,.071)
   }
  }
  m(wall,lic,0,0,-5.309,4.25,4.69,.52);
  for(let s of [-1,1]){
   m(wall,titan,s*.956,-.099,-4.97,1.866,4.12,.27);
   m(wall,navy,s*1.125,-.05,-4.81,1.221,3.95,.201);
   m(wall,amber,s*.117,-.05,-4.815,.032,3.98,.036);
   m(wall,ice,s*2.133,.174,-4.95,.043,3.342,.103);
   for(let j=-2;j<=2;j++)for(let k=0;k<4;k++)m(wall,lic,s*1.119,j*.721+k*.079,-4.681,1.046,.046,.091);
   for(let k=-3;k<=3;k++){
    m(wall,navy,s*3.2,-.322,k*1.37,.31,5.8,.107);
    m(wall,ash,s*3.062,-.322,k*1.37,.107,5.8,.028);
    m(wall,amber,s*3.015,-1.753,k*1.37,.054,.044,1.27)
   }
  }
  plate(wall,panel,.952,.27,-4.59,1.51,.755);
  m(wall,lic,0,-2.55,.5,7.8,.316,14);
  for(let j=-3;j<=3;j++)for(let k=-4;k<=4;k++){
   m(wall,titan,j*1.05,-2.365,k*1.33,1.019,.103,1.309);
   m(wall,navy,j*1.05,-2.308,k*1.33,.96,.014,1.211);
   m(wall,ash,j*1.05+.421,-2.297,k*1.33+.54,.09,.011,.035)
  }
  for(let s of [-1,1]){
   m(wall,ice,s*1.587,-2.293,.3,.042,.02,10);
   m(wall,titan,s*.745,-1.398,2.65,.19,1.779,2.54);
   m(wall,navy,s*.739,-1.307,2.71,.235,.496,3.173);
   m(wall,amber,s*.863,-1.262,2.711,.034,.048,2.974);
   m(wall,red,s*1.085,-1.468,1.28,.051,1.638,.063);
   m(wall,red,s*1.085,-.665,2.23,.051,.063,1.94);
   for(let z of [1.96,3.29]){
    m(wall,navy,s*.988,-.48,z,.245,1.479,.228);
    m(wall,titan,s*.988,.196,z,.282,.226,.304);
    m(wall,red,s*.829,.193,z,.252,.28,.247);
    m(wall,lic,s*.682,.198,z,.086,.169,.168)
   }
   m(wall,navy,s*.744,-1.693,1.08,.513,.78,.327);
   m(wall,ash,s*.744,-1.021,1.12,.116,.671,.115);
   const monitor=group(wall,s*.789,-.743,1.13);monitor.rotation.x=.27;monitor.rotation.y=pi+.28*s;
   m(monitor,lic,0,0,0,.502,.275,.118);plate(monitor,screen,0,0,.062,.443,.247)
  }
  m(wall,navy,0,-1.34,2.64,1.603,.62,3.38);
  m(wall,ice,0,-1.008,2.72,.57,.08,3.15);
  batch(wall);
  const obj=group(set,0,-.133,2.758);
  const chrome=mesh(obj,shell.geometry,mercury.clone());chrome.rotation.x=pi/2;chrome.scale.setScalar(1.85);
  const buffer=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  chrome.material.uniforms.env.value=buffer.texture;
  const lens=add(set,new T.CubeCamera(.06,28,buffer),0,-.13,2.75);
  const shimmer=glow(set,0x98f7ff,0,-.098,1.432,4.5,4.5,.12);
  const arc=add(set,new T.PointLight(0x7fdeff,1.46,7),0,-.327,1.375);
  add(set,new T.HemisphereLight(0xaccaff,0x879cbb,.46));
  add(set,new T.DirectionalLight(0xffc799,1.26),-3,4,4);
  add(set,new T.DirectionalLight(0xc6eaff,1.67),4,1,-4);
  add(set,new T.PointLight(0xffb26c,7.2,7),-2.25,2.16,-1.34);
  add(set,new T.PointLight(0x7cb7ff,5.5,6),2.34,-.32,-1.41);
  const reflected=glow(set,0xffe3bb,0,0,1.32,11,11,0);
  const dust=new T.BufferGeometry(),verts=[];
  for(let i=1;i<=560;i++)verts.push(Math.sin(i*14.37)*3,Math.cos(i*.973)*2.5,Math.sin(i*5.86)*4);
  dust.setAttribute('position',new T.Float32BufferAttribute(verts,3));const specks=add(set,new T.Points(dust,new T.PointsMaterial({color:0xbbdeff,size:.008,transparent:true,opacity:.41,depthWrite:false})));
  let imageID=-1;
  function pose(a,t,line){
   const {root,torso,neck,arms,legs,id,pad}=a,old=id===1;
   const breath=Math.sin(t*2.67+id),gasp=S(475.96,476.37,t)*(1-S(476.37,477.63,t)),shock=S(475.69,476.33,t);
   const pivot=S(483.81,484.98,t),lunge=S(484.52,485.67,t),startle=S(479.38+id*.32,480.05+id*.32,t);
   const curious=S(462.31,463.37,t)*(1-S(465.4,466.1,t)),back=S(473.12,473.78,t)*(1-S(475.3,475.79,t));
   const tilt=old?S(453.62,455.91,t):Math.max(curious,back,startle);
   const lower=old?.15*S(458.2,460,t)+.85*S(475.96,478.85,t):.74*tilt;
   root.position.set(a.x+(old?-.14*lunge:.028*breath),a.y+.025*breath+(old?.055*gasp-.099*lunge:0),a.z+(old?-.31*lunge:0));
   root.rotation.y=a.yaw+(old?-2.89*pivot:((id===2?.25:-.32)*tilt));
   torso.rotation.x=old?.086-.093*tilt-.067*gasp+.19*lunge:.093-.13*tilt;
   torso.rotation.z=old?-.029-.123*lunge:.04*Math.cos(id+t*.76);
   neck.rotation.x=old?.34-.21*tilt-.186*shock-.091*gasp+.023*breath+.19*lunge-.153*S(484.9,485.31,t):.31-.379*tilt+.039*breath;
   neck.rotation.y=old?-.086+.115*Math.sin(t*.97)-.36*(S(462.62,465.49,t)-S(466.99,469.51,t))+.052*shock-.85*(S(483.23,484.28,t)-pivot):-.081*tilt;
   neck.rotation.z=old?.039*Math.sin(t*1.63)+.074*gasp+.13*(1-pivot)*S(483,484,t):.028+.11*back;
   let k=Math.floor((t-first)*30),amp=((envelope[k-1]||0)+2*(envelope[k]||0)+(envelope[k+1]||0))/4;
   const talking=line&&line[2]===id;
   const speak=talking?clamp((amp-110)/1350)**.62:0;
   let blink=0;
   for(let mark of [453.63,458.47,462.33,466.82,473.88,475.79,482.83])blink+=Math.exp(-(((t-mark-(id-1)*.23)/.058)**2));
   let fear=old?shock:Math.max(back,startle);
   for(let e of a.eyes){
    const s=e.s;
    e.socket.scale.y=Math.max(.07,(old?.83:1)+fear*.41+.27*gasp-blink);
    e.iris.position.x=(old?-.021+.018*S(459.1,459.7,t)-.017*shock+.02*pivot:.026*tilt)*1.1-s*.006;
    e.brow.rotation.z=s*((old?.208:.04)-.31*fear+.214*lunge);
    e.brow.position.y=.157+.035*fear+.017*s*tilt+.031*gasp+.012*breath
   }
   const yell=old?S(484.63,485.06,t):0;
   const gap=.012+.069*speak*(old&&t>478&&t<480?.52:1)+.066*yell+(old?.039*gasp+.01*shock:.011*tilt);
   a.mouth.scale.set(.158+.085*yell+.015*speak,gap,.014);
   a.mouth.position.y=-.148-gap*.5;a.teeth.visible=gap>.037;a.teeth.scale.x=a.mouth.scale.x*.86;
   arms.forEach(({arm,elbow,s},i)=>{
    const reach=old&&s===-1?S(484.01,485.24,t):0;
    arm.rotation.x=-.39+.38*lower-.03*breath-1.59*reach-.31*lunge;
    arm.rotation.z=s*(.095+.093*lower-.26*reach+.23*lunge);
    elbow.rotation.x=-1.22+.96*lower+.37*reach-.17*lunge;
    elbow.rotation.z=-s*.194*(1-lower);
    legs[i].rotation.x=s*(.108+.47*lunge);legs[i].rotation.z=s*.095
   });
   pad.position.set(.247*lower,.418-.761*lower,.721-.211*lower);
   pad.rotation.set(-.51+.211*lower,.024+.52*lower,-.045-.41*lower);
   pad.visible=!old||t<483.22;a.wash.intensity=.197*(1-lower)
  }
  // Depth-aware lens softening and highlights, used only in the inspection scene.
  const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const frame=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2),samples:renderer.capabilities.isWebGL2?2:0});
  const grade=new T.ShaderMaterial({
   uniforms:{rgb:{value:frame.texture},depthMap:{value:frame.depthTexture},pixel:{value:new T.Vector2()},focus:{value:1},heat:{value:0}},
   vertexShader:'varying vec2 pt;void main(){pt=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D rgb,depthMap;uniform vec2 pixel;uniform float focus,heat;varying vec2 pt;
   void main(){
    float z=.72/(36.-texture2D(depthMap,pt).r*35.98);
    float blur=.38+smoothstep(.17,.95,abs(z-focus)/focus)*5.2;
    vec3 sum=texture2D(rgb,pt).rgb*2.,glint=vec3(0.);
    vec2 spin=vec2(.83,.56);
    for(int i=0;i<14;i++){
     float r=sqrt((float(i)+.35)/14.);
     spin=mat2(-.7374,.6755,-.6755,-.7374)*spin;
     sum+=texture2D(rgb,pt+spin*r*pixel*blur).rgb;
     vec3 h=texture2D(rgb,pt+spin*r*pixel*14.).rgb;
     glint+=max(h-.59,vec3(0.));
    }
    vec3 c=sum/16.;
    c=c*(1.15+.27*c)+glint*.047;
    c*=vec3(1.075,1.01,.969);c+=heat*vec3(.36,.16,.065);
    c=max(c-.006,vec3(0.))+.003*vec3(.41,.75,1.);
    c*=1.075-.71*dot(pt-.5,pt-.5);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
  });
  mesh(post,new T.PlaneGeometry(2,2),grade);
  const size=new T.Vector2(),target=V();
  function photograph(lo,heat){
   renderer.getDrawingBufferSize(size);
   let ratio=Math.min(1,1920/size.x,1190/size.y);
   frame.setSize(Math.max(1,Math.floor(size.x*ratio)),Math.max(1,Math.floor(size.y*ratio)));
   const actor=lo===462.19||lo===473.26?student:professor;
   actor.neck.localToWorld(target.set(0,.52,.38));target.applyMatrix4(eye.matrixWorldInverse);
   grade.uniforms.focus.value=Math.max(.3,-target.z);
   grade.uniforms.heat.value=heat;
   grade.uniforms.pixel.value.set(frame.height/(frame.width*850),1/850);
   renderer.setRenderTarget(frame);renderer.render(set,eye);renderer.setRenderTarget(null);renderer.render(post,ortho)
  }
  // Camera rails: time, position, focus, vertical field, roll.
  const shots=[
   [451,454.26,[-2.68,2.75,-4.24,0,-.48,1.22,44,-.035],[-1.65,1.93,-3.5,0,-.3,1.1,42,-.018]],
   [454.26,459.39,[1.39,.24,1.68,-.135,-.16,.123,50,.044],[.84,.14,1.55,-.039,.037,.19,44,.012]],
   [459.39,462.19,[-.74,.15,1.39,.04,.116,.21,45,-.055],[-.399,.15,1.32,.026,.117,.269,42,-.02]],
   [462.19,465.89,[-.81,.146,.896,-1.84,-.269,-.95,48,-.042],[-.792,.113,.618,-1.87,-.123,-.91,46,-.014]],
   [465.89,470.72,[.03,3.51,-2.59,0,-.6,1.51,47,0],[.28,3.44,-4.25,0,-.563,.55,48,0]],
   [470.72,473.26,[2.93,1.19,3.22,-.27,-.341,1.42,48,.023],[2.899,.613,2.433,-.16,-.312,1.17,46,0]],
   [473.26,475.71,[-.73,.236,.526,-1.74,-.103,-.889,45,.017],[-.775,.123,.323,-1.811,-.049,-.886,43,-.012]],
   [475.71,479.72,[.312,.193,1.233,0,.185,.329,41,-.057],[.703,.078,1.82,-.016,.016,.118,52,-.02]],
   [479.72,482.99,[-2.866,.11,1.21,-.17,-.27,.85,54,.048],[-2.915,.53,1.46,.16,-.184,.93,55,.014]],
   [482.99,484.36,[.97,.894,-2.84,-.06,-.194,.75,51,.022],[.62,.545,-2.73,-.12,-.146,.61,50,-.023]],
   [484.36,485.78,[-.787,.061,-2.827,-.14,-.232,.205,52,.065],[-.51,.244,-2.53,-.225,-.124,-.421,47,-.047]]
  ];
  function draw(t){
   const line=cues.find(a=>t>=a[0]&&t<a[1]),text=line?line[3]:'';
   if(sub.textContent!==text)sub.textContent=text;
   sub.classList.toggle('shout',t>=484.62);
   $('location').style.opacity=String(S(451.12,451.63,t)*(1-S(453.4,454.12,t)));
   const [lo,hi,a,b]=shots.find(s=>t<s[1])||shots.at(-1);
   let f=clamp((t-lo)/(hi-lo));f=.63*f+.37*S(0,1,f);
   const interp=i=>mix(a[i],b[i],f);
   const flare=S(484.43,485.69,t),ignition=S(485.34,485.77,t),waver=flare*.019;
   const pulse=Math.exp(-(((t-476.1)/.23)**2))+.6*Math.exp(-(((t-482.3)/.35)**2));
   eye.position.set(interp(0)+waver*Math.sin(44*t),interp(1)+.007*Math.sin(3*t)+waver*Math.cos(52*t),interp(2));
   eye.lookAt(interp(3),interp(4),interp(5));eye.rotateZ(interp(7)+.004*Math.sin(t*1.7));
   eye.aspect=cam.aspect;eye.fov=Math.min(99,interp(6)*Math.max(1,Math.pow(1.6/cam.aspect,.72)));eye.updateProjectionMatrix();
   for(const a of cast)pose(a,t,line);
   specks.rotation.y=.012*t;arc.color.set(flare>.17?0xffcc8b:0x88cfff);
   arc.intensity=.82+4*pulse+27*flare+42*ignition;
   shimmer.material.opacity=.105+.395*pulse+.029*Math.sin(t*3.8)+flare;
   reflected.material.opacity=2.4*flare;
   $('flare').style.opacity=String(ignition);
   const idx=Math.floor(lo*10);
   if(idx!==imageID){
    imageID=idx;obj.visible=shimmer.visible=reflected.visible=false;
    lens.update(renderer,set);obj.visible=shimmer.visible=reflected.visible=true
   }
   eye.updateMatrixWorld();photograph(lo,flare*flare)
  }
  draw.release=()=>{frame.dispose();buffer.dispose();imageID=-1};
  return draw
 }
 function toggle(force){
  if(!playing)return;
  pausedFilm=force??!pausedFilm;
  hold.textContent=pausedFilm?'继续':'暂停';
  if(pausedFilm)snd.pause();
  else {stamp=performance.now();if(!fallback)snd.play().catch(()=>{fallback=true})}
 }
 function poster(){
  if(!stage)stage=createStage();
  clock=first;stage(first)
 }
 function start(){
  if(playing||startTime!==null||active)return;
  resetKeys();playing=true;pausedFilm=false;fallback=false;clock=first;
  document.body.className='run cinema';hold.textContent='暂停';
  poster();stamp=performance.now();snd.muted=muted;snd.currentTime=0;
  snd.play().catch(e=>{if(playing&&e.name!=='AbortError')fallback=true});
 }
 function stop(){
  if(stage)stage.release();playing=pausedFilm=false;snd.pause();snd.currentTime=0;
  $('flare').style.opacity=0;sub.textContent='';$('location').style.opacity=0
 }
 function jump(){
  if(active||startTime!==null)return;
  stop();resetKeys();launch()
 }
 function frame(now){
  if(pausedFilm)return;
  if(fallback)clock+=Math.max(0,now-stamp)/1000;
  else clock=first+snd.currentTime;
  stamp=now;
  if(clock>=release||snd.ended){
   stage.release();playing=false;resetKeys();launch();return
  }
  stage(clock)
 }
 addEventListener('resize',()=>{if(playing&&pausedFilm)stage(clock)});
 direct.onclick=skip.onclick=jump;hold.onclick=()=>toggle();
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggle(true)});
 return {poster,start,jump,stop,toggle,frame,get playing(){return playing},get paused(){return pausedFilm},get time(){return clock}}
})();
