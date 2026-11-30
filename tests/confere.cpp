// funcoes copiadas dos gabaritos e slides da professora (sem os printf de acompanhamento)
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <string>
#include <iostream>
#include <sstream>
using namespace std;

struct arv { int info; struct arv* esq; struct arv* dir; };
typedef struct arv Arv;

int arv_vazia(Arv* a) { return a == NULL; }
Arv* arv_cria(int c, Arv* sae, Arv* sad) {
    Arv* p = (Arv*) malloc(sizeof(Arv));
    p->info = c; p->esq = sae; p->dir = sad;
    return p;
}
void preO(Arv* a) { if (!arv_vazia(a)) { printf(" %d", a->info); preO(a->esq); preO(a->dir); } }
void simO(Arv* a) { if (!arv_vazia(a)) { simO(a->esq); printf(" %d", a->info); simO(a->dir); } }
void posO(Arv* a) { if (!arv_vazia(a)) { posO(a->esq); posO(a->dir); printf(" %d", a->info); } }

int calculaPares(Arv* a) {
    if (arv_vazia(a)) return 0;
    int nosPares = 0;
    if (a->info % 2 == 0) nosPares = 1;
    return nosPares + calculaPares(a->esq) + calculaPares(a->dir);
}
int fs2(Arv* a) {
    if (arv_vazia(a)) return 0;
    if ((arv_vazia(a->esq)) && (arv_vazia(a->dir))) return 1;
    return fs2(a->esq) + fs2(a->dir);
}
int unico(Arv* a) {
    if (arv_vazia(a)) return 0;
    int cont = 0;
    if ((arv_vazia(a->esq) && !arv_vazia(a->dir)) || (!arv_vazia(a->esq) && arv_vazia(a->dir))) cont++;
    cont += unico(a->esq);
    cont += unico(a->dir);
    return cont;
}

Arv* abb_insere(Arv* a, int v) {
    if (a == NULL) {
        a = (Arv*) malloc(sizeof(Arv));
        a->info = v;
        a->esq = a->dir = NULL;
    }
    else if (v < a->info) a->esq = abb_insere(a->esq, v);
    else a->dir = abb_insere(a->dir, v);
    return a;
}
Arv* abb_retira(Arv* r, int v) {
    if (r == NULL) return NULL;
    else if (r->info > v) r->esq = abb_retira(r->esq, v);
    else if (r->info < v) r->dir = abb_retira(r->dir, v);
    else {
        if (r->esq == NULL && r->dir == NULL) { free(r); r = NULL; }
        else if (r->esq == NULL) { Arv* t = r; r = r->dir; free(t); }
        else if (r->dir == NULL) { Arv* t = r; r = r->esq; free(t); }
        else {
            Arv* f = r->esq;
            while (f->dir != NULL) { f = f->dir; }
            r->info = f->info;
            f->info = v;
            r->esq = abb_retira(r->esq, v);
        }
    }
    return r;
}

int extDireita(Arv* a) { while (a->dir != NULL) a = a->dir; return a->info; }
int extEsquerda(Arv* a) { while (a->esq != NULL) a = a->esq; return a->info; }
bool ehABB(Arv* a) {
    if (a == NULL) return true;
    printf(" %d", a->info);
    if (a->esq != NULL && a->info <= extDireita(a->esq)) return false;
    if (a->dir != NULL && a->info >= extEsquerda(a->dir)) return false;
    return ehABB(a->esq) && ehABB(a->dir);
}

#define N 5
struct fila2 { int n; int ini; float vet[N]; };
typedef struct fila2 Fila2;
void fim_erro(const char* m) { printf("%s", m); exit(1); }
void insere_fim(Fila2* f, float v) {
    if (f->n == N) fim_erro("CHEIA");
    int fim = (f->ini + f->n) % N;
    f->vet[fim] = v; f->n++;
}
void insere_ini(Fila2* f, float v) {
    if (f->n == N) fim_erro("CHEIA");
    int prec = (f->ini - 1 + N) % N;
    f->vet[prec] = v; f->ini = prec; f->n++;
}
void retira_ini(Fila2* f) { if (f->n == 0) fim_erro("VAZIA"); f->ini = (f->ini + 1) % N; f->n--; }
void retira_fim(Fila2* f) { if (f->n == 0) fim_erro("VAZIA"); f->n--; }

#define TAM 6
#define NF 10
struct Fila { int data[NF]; int tamanho; int inicio; };
Fila* criar() { Fila* f = (Fila*) malloc(sizeof(Fila)); f->tamanho = 0; f->inicio = 0; return f; }
bool vazia(Fila* f) { return f->tamanho == 0; }
void enqueue(Fila* f, int e) {
    if (f->tamanho == NF) fim_erro("Fila Cheia");
    int fim = (f->inicio + f->tamanho) % NF;
    f->data[fim] = e; f->tamanho++;
}
int dequeue(Fila* f) {
    int temp = f->data[f->inicio];
    f->inicio = (f->inicio + 1) % NF; f->tamanho--;
    return temp;
}
struct Grafo { bool m[TAM][TAM]; int visitados[TAM]; int tamanho; };
struct ListaAdj { int itens[TAM]; int tamanho; };
ListaAdj* adjacentes(Grafo* g, int v) {
    ListaAdj* l = (ListaAdj*) malloc(sizeof(ListaAdj));
    l->tamanho = 0;
    for (int j = 0; j < g->tamanho; j++)
        if (g->m[v][j]) { l->itens[l->tamanho] = j; l->tamanho++; }
    return l;
}
string cinza, preto;
void visitarSubGrafoEmProfundidade(Grafo* g, int vertice) {
    cinza += " " + to_string(vertice);
    g->visitados[vertice] = true;
    ListaAdj* adj = adjacentes(g, vertice);
    for (int i = 0; i < adj->tamanho; i++)
        if (!g->visitados[adj->itens[i]])
            visitarSubGrafoEmProfundidade(g, adj->itens[i]);
    preto += " " + to_string(vertice);
}
void visitarSubGrafoEmLargura(Grafo* g, int vertice) {
    g->visitados[vertice] = true;
    Fila* f = criar();
    enqueue(f, vertice);
    printf(" %d", vertice);
    while (!vazia(f)) {
        int u = dequeue(f);
        ListaAdj* adj = adjacentes(g, u);
        for (int i = 0; i < adj->tamanho; i++)
            if (!g->visitados[adj->itens[i]]) {
                g->visitados[adj->itens[i]] = true;
                printf(" %d", adj->itens[i]);
                enqueue(f, adj->itens[i]);
            }
    }
}


// ---- filas (gabarito da aula 23, com os nomes do enunciado) ----
int voltas;
vector<int> sobra;
int frente(Fila* f) { return f->data[f->inicio]; }
void combina_filas(Fila* f_res, Fila* f1, Fila* f2) {
    int elemento;
    while (!vazia(f1) && !vazia(f2)) {
        voltas++;
        elemento = dequeue(f1);
        enqueue(f_res, elemento);
        elemento = dequeue(f2);
        enqueue(f_res, elemento);
    }
    if (vazia(f1))
        while (!vazia(f2)) { elemento = dequeue(f2); enqueue(f_res, elemento); sobra.push_back(elemento); }
    else
        while (!vazia(f1)) { elemento = dequeue(f1); enqueue(f_res, elemento); sobra.push_back(elemento); }
}
Fila* ORDENAR(Fila* fila1, Fila* fila2) {
    Fila* res = criar();
    while (!vazia(fila1) && !vazia(fila2)) {
        voltas++;
        int frente1 = frente(fila1);
        int frente2 = frente(fila2);
        if (frente1 < frente2) enqueue(res, dequeue(fila1));
        else enqueue(res, dequeue(fila2));
    }
    if (vazia(fila1))
        while (!vazia(fila2)) { int e = dequeue(fila2); sobra.push_back(e); enqueue(res, e); }
    if (vazia(fila2))
        while (!vazia(fila1)) { int e = dequeue(fila1); sobra.push_back(e); enqueue(res, e); }
    return res;
}

// ---- ABB (gabarito da aula 32 e slides) ----
Arv* inverter(Arv* a) {
    if (a != NULL) {
        Arv* aux = a->esq;
        a->esq = a->dir;
        a->dir = aux;
        a->esq = inverter(a->esq);
        a->dir = inverter(a->dir);
    }
    return a;
}
void imprime_cresc(Arv* a) { if (a != NULL) { imprime_cresc(a->esq); printf(" %d", a->info); imprime_cresc(a->dir); } }
void imprime_decr(Arv* a) { if (a != NULL) { imprime_decr(a->dir); printf(" %d", a->info); imprime_decr(a->esq); } }
Arv* abb_busca(Arv* r, int v) {
    if (r != NULL) printf(" %d", r->info);  // so para registrar o caminho
    if (r == NULL) return NULL;
    else if (r->info > v) return abb_busca(r->esq, v);
    else if (r->info < v) return abb_busca(r->dir, v);
    else return r;
}

// ---- grafo (main.cpp da aula 32) ----
void inserirAresta(Grafo* g, int v1, int v2) { g->m[v1][v2] = true; }
void removerAresta(Grafo* g, int v1, int v2) { g->m[v1][v2] = false; }

// ---- heap.c entregue no T2 ----
#define MAX 150
typedef struct heap {
    int heap[MAX];
    int tam;
} Heap;
int pai(int i){
    return (i - 1) / 2;
}
int esquerda(int i){
    return 2*i + 1;
}
int direita(int i){
    return 2*i + 2;
}
void troca(Heap *h, int i){
    int aux = h->heap[i];
    h->heap[i] = h->heap[pai(i)];
    h->heap[pai(i)] = aux;
}
void upHeap(Heap *h, int i){
    while(i > 0){

        if(h->heap[i] > h->heap[pai(i)]){
            troca(h, i);
            i = pai(i);

        } else break;
    }
}
void downHeap(Heap *h, int i){
    int maiorFilho;
    while(1){
        int d = direita(i);
        int e = esquerda(i);

        if(d < h->tam){
            if(h->heap[d] > h->heap[e]) maiorFilho = d;
            else maiorFilho = e;

        } else if(e < h->tam) maiorFilho = e;

        else break;

        if(h->heap[i] >= h->heap[maiorFilho]) break;
        else troca(h, maiorFilho);

        i = maiorFilho;
    }
}

int k;
Arv* monta(vector<int>& p, vector<int>& s, int a, int b) {
    if (a > b) return NULL;
    int v = p[k++], i = a;
    while (s[i] != v) i++;
    Arv* e = monta(p, s, a, i - 1);
    Arv* d = monta(p, s, i + 1, b);
    return arv_cria(v, e, d);
}

int main() {
    string ln;
    while (getline(cin, ln)) {
        istringstream in(ln);
        string t, q;
        in >> t;
        auto ler = [&](int n) { vector<int> v(n); for (auto& x : v) in >> x; return v; };
        if (t == "D") {
            Fila2 f; f.n = 0; f.ini = 0;
            string o;
            while (in >> o) {
                float v;
                if (o == "insere_fim") { in >> v; insere_fim(&f, v); }
                else if (o == "insere_ini") { in >> v; insere_ini(&f, v); }
                else if (o == "retira_ini") retira_ini(&f);
                else retira_fim(&f);
            }
            printf("D %d", f.ini);
            for (int i = 0; i < f.n; i++) printf(" %.0f", f.vet[(f.ini + i) % N]);
        } else if (t == "M" || t == "T") {
            int n; in >> q >> n;
            auto p = ler(n), s = ler(n);
            k = 0;
            Arv* a = monta(p, s, 0, n - 1);
            printf("%s", t.c_str());
            if (t == "M") printf(" %d", q == "folhas" ? fs2(a) : q == "um" ? unico(a) : calculaPares(a));
            else if (q == "pre") preO(a);
            else if (q == "sim") simO(a);
            else posO(a);
        } else if (t == "B") {
            int n, x; in >> n;
            auto v = ler(n); in >> x;
            Arv* a = NULL;
            for (int y : v) a = abb_insere(a, y);
            a = abb_retira(a, x);
            printf("B"); preO(a);
        } else if (t == "E") {
            int n; in >> n;
            auto p = ler(n), s = ler(n);
            k = 0;
            Arv* a = monta(p, s, 0, n - 1);
            printf("E");
            bool b = ehABB(a);
            printf(" %s", b ? "true" : "false");
        } else if (t == "F") {
            int n1, n2; in >> q >> n1;
            auto a = ler(n1); in >> n2;
            auto b = ler(n2);
            Fila *f1 = criar(), *f2 = criar(), *res = criar();
            for (int y : a) enqueue(f1, y);
            for (int y : b) enqueue(f2, y);
            voltas = 0; sobra.clear();
            if (q == "combina") {
                combina_filas(res, f1, f2);
                printf("F %d", (int) sobra.size());
                while (!vazia(res)) printf(" %d", dequeue(res));
            } else {
                ORDENAR(f1, f2);
                printf("F %d", voltas);
                for (int y : sobra) printf(" %d", y);
            }
        } else if (t == "I") {
            int n, x; in >> q >> n;
            auto p = ler(n), s = ler(n); in >> x;
            k = 0;
            Arv* a = monta(p, s, 0, n - 1);
            a = inverter(a);
            printf("I"); preO(a); printf(" |");
            if (q == "cresc") imprime_cresc(a); else imprime_decr(a);
            printf(" |");
            Arv* r = abb_busca(a, x);
            printf(" %s", r == NULL ? "NULL" : "achou");
        } else if (t == "H") {
            int n, x; in >> n;
            auto v = ler(n); in >> x;
            Heap h; h.tam = 0;
            for (int y : v) h.heap[h.tam++] = y;
            h.heap[h.tam++] = x;
            upHeap(&h, h.tam - 1);
            printf("H");
            for (int i = 0; i < h.tam; i++) printf(" %d", h.heap[i]);
            printf(" |");
            h.heap[0] = h.heap[h.tam - 1];
            h.tam--;
            downHeap(&h, 0);
            for (int i = 0; i < h.tam; i++) printf(" %d", h.heap[i]);
        } else if (t == "R") {
            int n, V, W; in >> n;
            Grafo g; g.tamanho = TAM;
            for (int i = 0; i < TAM; i++) for (int j = 0; j < TAM; j++) g.m[i][j] = false;
            while (n--) {
                int u, w; in >> q >> u >> w;
                if (q == "i") inserirAresta(&g, u, w); else removerAresta(&g, u, w);
            }
            in >> V >> W;
            ListaAdj* l = adjacentes(&g, V);
            printf("R");
            for (int i = 0; i < l->tamanho; i++) printf(" %d", l->itens[i]);
            int grau = 0;
            for (int j = 0; j < TAM; j++) { if (g.m[W][j]) grau++; if (g.m[j][W]) grau++; }
            printf(" | %d", grau);
        } else if (t == "G") {
            Grafo g; g.tamanho = TAM;
            for (int i = 0; i < TAM; i++)
                for (int j = 0; j < TAM; j++) { int x; in >> x; g.m[i][j] = x; }
            cinza = preto = "";
            for (int i = 0; i < TAM; i++) g.visitados[i] = false;
            for (int i = 0; i < TAM; i++) if (!g.visitados[i]) visitarSubGrafoEmProfundidade(&g, i);
            printf("G%s |%s |", cinza.c_str(), preto.c_str());
            for (int i = 0; i < TAM; i++) g.visitados[i] = false;
            for (int i = 0; i < TAM; i++) if (!g.visitados[i]) visitarSubGrafoEmLargura(&g, i);
        }
        printf("\n");
    }
}
