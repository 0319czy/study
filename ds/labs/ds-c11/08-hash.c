#include <stdio.h>
#include <stdbool.h>
#define M 7
#define EMPTY -2
#define DEL -1
static int t[M];
static void init(void){for(int i=0;i<M;i++)t[i]=EMPTY;}
static int h(int k){return ((k%M)+M)%M;}
static bool put(int k){int i=h(k);for(int n=0;n<M;n++){int j=(i+n)%M;if(t[j]==EMPTY||t[j]==DEL){t[j]=k;return true;}if(t[j]==k)return true;}return false;}
static int get(int k){int i=h(k);for(int n=0;n<M;n++){int j=(i+n)%M;if(t[j]==EMPTY)return -1;if(t[j]==k)return j;}return -1;}
static bool erase(int k){int j=get(k);if(j<0)return false;t[j]=DEL;return true;}
static void dump(void){printf("table:");for(int i=0;i<M;i++)printf(" %d",t[i]);printf("\n");}
int main(void){init();int keys[]={10,20,3,17,27};for(int i=0;i<5;i++)put(keys[i]);dump();printf("get17=%d\nget99=%d\n",get(17),get(99));printf("erase17=%d\n",erase(17));printf("get17-after=%d\n",get(17));dump();return 0;}
