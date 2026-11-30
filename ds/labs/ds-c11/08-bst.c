#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
typedef struct Node { int key; struct Node *l,*r; } Node;
static Node *ins(Node *t,int k){
  if(!t){ t=malloc(sizeof *t); if(!t) exit(2); t->key=k;t->l=t->r=NULL; return t; }
  if(k<t->key) t->l=ins(t->l,k); else if(k>t->key) t->r=ins(t->r,k);
  return t;
}
static Node *find(Node *t,int k){ while(t&&t->key!=k) t=k<t->key?t->l:t->r; return t; }
static Node *minNode(Node *t){ while(t&&t->l)t=t->l; return t; }
static Node *del(Node *t,int k){
  if(!t) return NULL;
  if(k<t->key) t->l=del(t->l,k);
  else if(k>t->key) t->r=del(t->r,k);
  else {
    if(!t->l){ Node *r=t->r; free(t); return r; }
    if(!t->r){ Node *l=t->l; free(t); return l; }
    Node *m=minNode(t->r); t->key=m->key; t->r=del(t->r,m->key);
  }
  return t;
}
static void inorder(Node *t){ if(!t)return; inorder(t->l); printf("%d ",t->key); inorder(t->r); }
int main(void){
  int a[]={50,30,70,20,40,60,80}; Node *root=NULL;
  for(int i=0;i<7;i++) root=ins(root,a[i]);
  printf("inorder:"); inorder(root); printf("\n");
  printf("find40=%d find65=%d\n",find(root,40)!=NULL,find(root,65)!=NULL);
  root=del(root,30); printf("after-del30:"); inorder(root); printf("\n");
  root=del(root,50); printf("after-del50:"); inorder(root); printf("\n");
  return 0;
}
