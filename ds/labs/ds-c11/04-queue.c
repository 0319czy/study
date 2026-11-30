#include <stdio.h>
#include <stdbool.h>
#define CAP 5
typedef struct { int a[CAP]; int head, tail, count; } Queue;
static void init(Queue *q){ q->head=q->tail=q->count=0; }
static bool enq(Queue *q,int v){ if(!q||q->count>=CAP) return false; q->a[q->tail]=v; q->tail=(q->tail+1)%CAP; q->count++; return true; }
static bool deq(Queue *q,int *out){ if(!q||q->count==0) return false; *out=q->a[q->head]; q->head=(q->head+1)%CAP; q->count--; return true; }
static void dump(const char *t,Queue *q){ printf("%s count=%d head=%d tail=%d [",t,q->count,q->head,q->tail); for(int i=0;i<q->count;i++) printf("%s%d",i?", ":"",q->a[(q->head+i)%CAP]); printf("]\n"); }
int main(void){ Queue q; init(&q); enq(&q,10);enq(&q,30);enq(&q,40); dump("start",&q); int v=0; printf("deq=%d\n",deq(&q,&v)); printf("value=%d\n",v); dump("after-deq",&q); enq(&q,50);enq(&q,60);enq(&q,70); dump("wrap",&q); printf("full-enq=%d\n",enq(&q,80)); Queue e; init(&e); v=0; printf("empty-deq=%d\n",deq(&e,&v)); return 0; }
