#include <math.h>
/* x,y in pixels, z bigger = nearer; id/bary buffers */
void ras(const float*P,const unsigned*ix,int nt,int W,int H,float*Z,int*id,float*B,int cull){for(int i=0;i<W*H;i++){Z[i]=-1e9;id[i]=-1;}
for(int t=0;t<nt;t++){const float*a=P+3*ix[3*t],*b=P+3*ix[3*t+1],*c=P+3*ix[3*t+2];float A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(A)<1e-9)continue;if(cull&&A*cull<0)continue;
int x0=fmaxf(0,floorf(fminf(a[0],fminf(b[0],c[0])))),x1=fminf(W-1,ceilf(fmaxf(a[0],fmaxf(b[0],c[0])))),y0=fmaxf(0,floorf(fminf(a[1],fminf(b[1],c[1])))),y1=fminf(H-1,ceilf(fmaxf(a[1],fmaxf(b[1],c[1]))));
for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float px=x+.5f,py=y+.5f;float v=((px-a[0])*(c[1]-a[1])-(py-a[1])*(c[0]-a[0]))/A,w=((b[0]-a[0])*(py-a[1])-(b[1]-a[1])*(px-a[0]))/A,u=1-v-w;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;float z=u*a[2]+v*b[2]+w*c[2];int i=y*W+x;if(z>Z[i]){Z[i]=z;id[i]=t;B[3*i]=u;B[3*i+1]=v;B[3*i+2]=w;}}}}
