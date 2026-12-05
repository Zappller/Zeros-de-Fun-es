import numpy as np
from numpy.polynomial import Polynomial

# def que recebe os coeficientes do polinômio e retorna um objeto Polynomial


def receber_coeficientes():
    while True:
        texto = input(
            "Digite os coeficientes do polinômio, separados por espaço (do termo de maior grau para o termo constante): ").replace(',', '.')

        try:
            coef = [float(c) for c in texto.split()]
        except ValueError:
            print("Erro: Por favor, digite apenas números válidos.")
            continue
        if len(coef) < 2:
            print("Erro: Por favor, digite pelo menos dois coeficientes.")
        elif len(coef) > 10:
            print("Erro: Por favor, digite no máximo 10 coeficientes.")
        elif coef[-1] == 0:
            print("Erro: O coeficiente do termo de maior grau não pode ser zero.")
        elif any(abs(c) > 1e6 for c in coef):
            print(
                "Erro: Por favor, digite coeficientes com valores absolutos menores ou iguais a 1e6.")
        else:
            return intervalodebusca(Polynomial(coef))
# Def que recebe o intervalo de busca das raízes e retorna os valores de a e b


def intervalodebusca(p):
    while True:
        try:
            intervalo = input(
                "Digite o intervalo de busca das raízes, separados por espaço: ")
            a, b = [float(x) for x in intervalo.split()]
            if a >= b:
                print(
                    "Erro: O valor inicial do intervalo deve ser menor que o valor final.")
                continue
            return mudancadesinal(p, a, b)
        except ValueError:
            print("Erro: Por favor, digite dois números válidos separados por espaço.")
# Def que verifica as mudanças de sinais dado o intervalo que o usuário digitou e retorna uma lista com os intervalos onde há mudança de sinal


def mudancadesinal(p, a, b, n=1000):
    xs = np.linspace(a, b, n+1)
    result = p(xs)

    sinais = np.sign(result)
    trocas = []
    for i in range(len(xs)-1):
        if sinais[i] == 0:
            trocas.append((float(xs[i]), float(xs[i]), "Raiz exata"))
        elif sinais[i] * sinais[i+1] < 0:
            trocas.append((float(xs[i]), float(xs[i+1]), "Troca de sinal"))
    if sinais[-1] == 0:
        trocas.append((float(xs[-1]), float(xs[-1]), "Raiz exata"))
    print(trocas)
    return trocas


def bisseccao(p, a, b, tol=1e-6, max_iter=100):
    if p(a) * p(b) > 0:
        print("Erro: O polinômio não muda de sinal no intervalo fornecido.")
        return None

    for i in range(max_iter):
        c = (a + b) / 2
        if abs(p(c)) < tol or (b - a) / 2 < tol:
            return c
        if p(c) * p(a) < 0:
            b = c
        else:
            a = c
    print("Aviso: Número máximo de iterações atingido.")
    return (a + b) / 2


receber_coeficientes()
