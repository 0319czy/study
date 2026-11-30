#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
typedef struct Node { int v; struct Node *next; } Node;
static Node *node(int v){ Node *n=malloc(sizeof *n); if(!n) exit(2); n->v=v; n->next=NULL; return n; }
static bool insertAt(Node **head,int pos,int v,int *moves){
  if(!head || pos<0) return false;
  Node *n=node(v); if(pos==0){ n->next=*head; *head=n; *moves=0; return true; }
  Node *p=*head; int i=0; while(p && i<pos-1){p=p->next;i++;}
  if(!p){ free(n); return false; }
  n->next=p->next; p->next=n; *moves=pos; return true;
}
static bool deleteAt(Node **head,int pos,int *out,int *moves){
  if(!head || !*head || pos<0) return false;
  if(pos==0){ Node *n=*head; *out=n->v; *head=n->next; free(n); *moves=0; return true; }
  Node *p=*head; int i=0; while(p->next && i<pos-1){p=p->next;i++;}
  if(!p->next) return false;
  Node *n=p->next; *out=n->v; p->next=n->next; free(n); *moves=pos; return true;
}
static void print(const char *t,Node *h){ printf("%s [",t); for(Node *p=h;p;p=p->next) printf("%s%d",p==h?"":", ",p->v); printf("]\n"); }
static void freeAll(Node **h){ while(*h){Node *n=*h;*h=n->next;free(n);} }
int main(void){
  Node *h=NULL; int m0=0; insertAt(&h,0,10,&m0); insertAt(&h,1,30,&m0); insertAt(&h,2,40,&m0); print("start",h);
  int m=0; bool ok=insertAt(&h,1,20,&m); printf("insert(1,20)=%d moves=%d\n",ok,m); print("after-insert",h);
  int out=0; ok=deleteAt(&h,2,&out,&m); printf("delete(2)=%d deleted=%d moves=%d\n",ok,out,m); print("after-delete",h);
  Node *e=NULL; m=0; printf("empty-delete=%d\n",deleteAt(&e,0,&out,&m));
  m=0; printf("negative-insert=%d\n",insertAt(&h,-1,9,&m));
  m=0; printf("beyond-insert=%d\n",insertAt(&h,99,9,&m)); freeAll(&h); return 0;
}
