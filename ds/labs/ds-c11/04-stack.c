#include <stdio.h>
#include <stdbool.h>
#define CAP 5
typedef struct { int a[CAP]; int top; } Stack;
static void init(Stack *s){ s->top=0; }
static bool push(Stack *s,int v){ if(!s||s->top>=CAP) return false; s->a[s->top++]=v; return true; }
static bool pop(Stack *s,int *out){ if(!s||s->top==0) return false; *out=s->a[--s->top]; return true; }
static void dump(const char *t,Stack *s){ printf("%s top=%d [",t,s->top); for(int i=0;i<s->top;i++) printf("%s%d",i?", ":"",s->a[i]); printf("]\n"); }
int main(void){ Stack s; init(&s); push(&s,10);push(&s,30);push(&s,40); dump("start",&s); int v=0; printf("pop=%d\n",pop(&s,&v)); printf("value=%d\n",v); dump("after-pop",&s); Stack e; init(&e); v=0; printf("empty-pop=%d\n",pop(&e,&v)); Stack f; init(&f); for(int i=0;i<CAP;i++)push(&f,i+1); printf("full-push=%d\n",push(&f,9)); return 0; }
