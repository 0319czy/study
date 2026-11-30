#include <stdio.h>
#include <stdlib.h>
typedef struct N{int k,h;struct N*l,*r;}N;
static int h(N*n){return n?n->h:0;}
static int mx(int a,int b){return a>b?a:b;}
static void up(N*n){n->h=1+mx(h(n->l),h(n->r));}
static N* rotR(N*y){N*x=y->l;N*t=x->r;x->r=y;y->l=t;up(y);up(x);return x;}
static N* rotL(N*x){N*y=x->r;N*t=y->l;y->l=x;x->r=t;up(x);up(y);return y;}
static int bal(N*n){return n?h(n->l)-h(n->r):0;}
static N* ins(N*n,int k){if(!n){n=calloc(1,sizeof *n);n->k=k;n->h=1;return n;}if(k<n->k)n->l=ins(n->l,k);else if(k>n->k)n->r=ins(n->r,k);else return n;up(n);int b=bal(n);if(b>1&&k<n->l->k)return rotR(n);if(b<-1&&k>n->r->k)return rotL(n);if(b>1&&k>n->l->k){n->l=rotL(n->l);return rotR(n);}if(b<-1&&k<n->r->k){n->r=rotR(n->r);return rotL(n);}return n;}
static void ino(N*n){if(!n)return;ino(n->l);printf("%d ",n->k);ino(n->r);}
int main(void){N*root=NULL;int ks[]={10,20,30,40,50,25};for(int i=0;i<6;i++)root=ins(root,ks[i]);printf("root=%d height=%d\n",root->k,root->h);printf("inorder:");ino(root);printf("\n");return 0;}
