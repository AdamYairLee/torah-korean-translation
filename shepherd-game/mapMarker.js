// The HUD canvas uses two backing pixels per map unit. Keep the marker
// centred on its world position, even during a pan or a climb.
export const mapSize=200;
export const mapCenter=mapSize/2;
let sprite;
function makeMarker(){
  const image=document.createElement('canvas');
  image.width=image.height=112;
  const c=image.getContext('2d');
  c.scale(2,2);c.translate(28,28);
  const glow=c.createRadialGradient(0,0,6,0,0,27);
  glow.addColorStop(0,'#007fff55');glow.addColorStop(.55,'#16caff35');glow.addColorStop(1,'#008aff00');
  c.fillStyle=glow;c.fillRect(-28,-28,56,56);
  c.lineCap=c.lineJoin='round';
  // Broken arcs leave approaching sheep and enemies visible.
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    c.beginPath();c.arc(0,0,18.6,a+.24,a+1.33);
    c.strokeStyle='#062f56c9';c.lineWidth=3.1;c.stroke();
    c.strokeStyle='#b9f6ff';c.lineWidth=1.35;c.stroke();
  }
  const arrow=new Path2D('M0 -15 L10.5 11 L0 6 L-10.5 11 Z');
  c.strokeStyle='#10233f';c.lineWidth=6;c.stroke(arrow);
  c.strokeStyle='#fffcde';c.lineWidth=3.3;c.stroke(arrow);
  const blue=c.createLinearGradient(0,-14,0,10);
  blue.addColorStop(0,'#30edff');blue.addColorStop(.58,'#1185ff');blue.addColorStop(1,'#0046ad');
  c.fillStyle=blue;c.fill(arrow);
  c.fillStyle='#003c99ab';c.fill(new Path2D('M0 -15 L10.5 11 L0 6 Z'));
  return image;
}
export function drawPlayer(c,x,y,heading=0,size=1){
  sprite??=makeMarker();
  const r=28*size;
  if(heading){
    c.save();c.translate(x,y);c.rotate(heading);
    c.drawImage(sprite,-r,-r,r*2,r*2);c.restore();
  }else c.drawImage(sprite,x-r,y-r,r*2,r*2);
}
