#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 256
#define I(x,y) ((y)*N+(x))
typedef float F;static F u[N*N],v[N*N],u0[N*N],v0[N*N],T[N*N],D[N*N],S[N*N],p[N*N],dv[N*N],w[N*N];
static F rnd(){return rand()/(F)RAND_MAX;}
static F smp(F*a,F x,F y){if(x<0||y<0||x>N-1.001||y>N-1.001){x=fmaxf(0,fminf(N-1.001,x));y=fmaxf(0,fminf(N-1.001,y));}int i=x,j=y;F fx=x-i,fy=y-j;return (a[I(i,j)]*(1-fx)+a[I(i+1,j)]*fx)*(1-fy)+(a[I(i,j+1)]*(1-fx)+a[I(i+1,j+1)]*fx)*fy;}
static void adv(F*a,F dt){for(int y=0;y<N;y++)for(int x=0;x<N;x++){F mx=x-dt*.5*u[I(x,y)],my=y-dt*.5*v[I(x,y)];S[I(x,y)]=smp(a,x-dt*smp(u,mx,my),y-dt*smp(v,mx,my));}memcpy(a,S,sizeof S);}
static F EX=0;static void proj(){for(int y=1;y<N-1;y++)for(int x=1;x<N-1;x++)dv[I(x,y)]=-.5f*(u[I(x+1,y)]-u[I(x-1,y)]+v[I(x,y+1)]-v[I(x,y-1)])+EX*fminf(1.f,D[I(x,y)]);
 for(int k=0;k<60;k++)for(int c=0;c<2;c++)for(int y=1;y<N-1;y++)for(int x=1+((y+c)&1);x<N-1;x+=2){F q=(dv[I(x,y)]+p[I(x-1,y)]+p[I(x+1,y)]+p[I(x,y-1)]+p[I(x,y+1)])*.25f;p[I(x,y)]+=1.7f*(q-p[I(x,y)]);}
 for(int y=1;y<N-1;y++)for(int x=1;x<N-1;x++){u[I(x,y)]-=.5f*(p[I(x+1,y)]-p[I(x-1,y)]);v[I(x,y)]-=.5f*(p[I(x,y+1)]-p[I(x,y-1)]);}}
static void vort(F e,F dt){for(int y=1;y<N-1;y++)for(int x=1;x<N-1;x++)w[I(x,y)]=.5f*(v[I(x+1,y)]-v[I(x-1,y)]-u[I(x,y+1)]+u[I(x,y-1)]);
 for(int y=2;y<N-2;y++)for(int x=2;x<N-2;x++){F gx=.5f*(fabsf(w[I(x+1,y)])-fabsf(w[I(x-1,y)])),gy=.5f*(fabsf(w[I(x,y+1)])-fabsf(w[I(x,y-1)]));F l=sqrtf(gx*gx+gy*gy)+1e-5f;u[I(x,y)]+=e*dt*gy/l*w[I(x,y)];v[I(x,y)]-=e*dt*gx/l*w[I(x,y)];}}
static unsigned char*atl;static int CS=128,GR=8;
static void put(int f,F ht,F ds){int cx=(f%GR)*CS,cy=(f/GR)*CS;static F L[N*N];/* light from the upper left, through the density */
 for(int y=N-1;y>=0;y--)for(int x=0;x<N;x++){F a=(y<N-1&&x>0)?L[I(x-1,y+1)]:0,b=(y<N-1)?L[I(x,y+1)]:0;L[I(x,y)]=.45f*a+.55f*b+D[I(x,y)]*.035f*ds;}
 int r=N/CS;for(int y=0;y<CS;y++)for(int x=0;x<CS;x++){F h=0,d=0,l=0;for(int j=0;j<r;j++)for(int i=0;i<r;i++){int q=I(x*r+i,y*r+j);h+=T[q];d+=D[q];l+=expf(-L[q]);}h/=r*r;d/=r*r;l/=r*r;F ex=fmaxf(fabsf(x-CS/2+.5f),fabsf(y-CS/2+.5f))/(CS/2);F fade=fminf(1,fmaxf(0,(1-ex)*9));
  unsigned char*o=atl+((cy+CS-1-y)*CS*GR+cx+x)*3;F q=1-expf(-h*ht);o[0]=255*fminf(1,q)*fade;o[1]=255*(1-expf(-d*ds))*fade;o[2]=255*fminf(1,l);}}
int main(int c,char**a){int mode=atoi(a[1]);srand(7+mode*13);int FR=64;atl=calloc(CS*GR*CS*GR*3,1);F dt=1;
 if(mode==0||mode==1){/* 0 explosion (fire turning to smoke) 1 smoke puff */
  F cx=N/2,cy=mode?N*.42:N*.42;for(int k=0;k<70;k++){F an=rnd()*6.283,rr=powf(rnd(),.6)*(mode?15:14),bx=cx+cosf(an)*rr,by=cy+sinf(an)*rr,R=4+rnd()*6;F sp=(mode?2.2:4.0)*(.2+1.3*rnd());for(int y=0;y<N;y++)for(int x=0;x<N;x++){F d2=(x-bx)*(x-bx)+(y-by)*(y-by);F g=expf(-d2/(R*R));T[I(x,y)]+=g*(mode?0:1.5);D[I(x,y)]+=g*(mode?.9:.55);u[I(x,y)]+=g*cosf(an)*sp;v[I(x,y)]+=g*sinf(an)*sp;}}
  int sub=mode?3:3;for(int f=0;f<FR;f++){put(f,1.3,mode?1.5:1.7);EX=(mode?.13f:.15f)*expf(-f/(mode?5.f:4.f));for(int s=0;s<sub;s++){for(int i=0;i<N*N;i++){v[i]+=dt*(T[i]*.012f+D[i]*(mode?.005f:.002f));}
    vort(mode?.5:.7,dt);proj();memcpy(u0,u,sizeof u);memcpy(v0,v,sizeof v);adv(u,dt);adv(v,dt);adv(T,dt);adv(D,dt);F kt=mode?0:.978f,kd=mode?.990f:.991f;F damp=mode?.982f:.978f;for(int i=0;i<N*N;i++){F h=T[i];T[i]*=kt;T[i]=fmaxf(0,T[i]-.004f);D[i]=fmaxf(0,D[i]*kd-(f>26?.0035f:.0004f))+(mode?0:h*.006f);u[i]*=damp;v[i]*=damp;}}}}
 else{/* 2 flame: continuous, looped by cross-fading */
  int warm=130,ov=16,tot=warm+FR+ov;F*K=malloc(sizeof(F)*N*N*2*(FR+ov));for(int f=0;f<tot;f++){for(int s=0;s<3;s++){for(int k=0;k<7;k++){F ph=f*.21+s*.07+k*1.9;F bx=N/2+sinf(ph*1.3+k)*13+(k-3)*8,R=9+3*sinf(ph*2.1);for(int y=6;y<44;y++)for(int x=30;x<N-30;x++){F g=expf(-((x-bx)*(x-bx)+(y-20)*(y-20)*1.6f)/(R*R));T[I(x,y)]=fminf(2.2f,T[I(x,y)]+g*.5f);D[I(x,y)]=fminf(1.f,D[I(x,y)]+g*.05f);u[I(x,y)]+=g*.16f*sinf(ph*3.7+k*2);}}
    for(int i=0;i<N*N;i++){v[i]+=T[i]*.060f;v[i]=fmaxf(-3.f,fminf(5.f,v[i]));u[i]=fmaxf(-3.f,fminf(3.f,u[i]));}vort(.28,dt);proj();adv(u,dt);adv(v,dt);adv(T,dt);adv(D,dt);for(int i=0;i<N*N;i++){T[i]=fmaxf(0,T[i]*.9865f-.0052f);D[i]*=.985f;u[i]*=.97f;v[i]*=.992f;}}
   if(f>=warm){memcpy(K+(f-warm)*2*N*N,T,sizeof T);memcpy(K+((f-warm)*2+1)*N*N,D,sizeof D);}}
  for(int f=0;f<FR;f++){F a=f<ov?(F)f/ov:1;for(int i=0;i<N*N;i++){T[i]=K[f*2*N*N+i]*a+(a<1?K[(f+FR)*2*N*N+i]*(1-a):0);D[i]=K[(f*2+1)*N*N+i]*a+(a<1?K[((f+FR)*2+1)*N*N+i]*(1-a):0);}put(f,1.25,1.);}}
 FILE*o=fopen(a[2],"wb");fprintf(o,"P6\n%d %d\n255\n",CS*GR,CS*GR);fwrite(atl,1,CS*GR*CS*GR*3,o);fclose(o);}
