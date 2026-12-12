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
        elif coef[0] == 0:
            print("Erro: O coeficiente do termo de maior grau não pode ser zero.")
        elif any(abs(c) > 1e6 for c in coef):
            print(
                "Erro: Por favor, digite coeficientes com valores absolutos menores ou iguais a 1e6.")
        else:
            # Inverte a lista de coeficientes para criar o polinômio corretamente
            return Polynomial(coef[::-1])


def intervalodebusca():
    while True:
        try:
            intervalo = input(
                "Digite o intervalo de busca das raízes, separados por espaço: ")
            a, b = [float(x) for x in intervalo.split()]
            if a >= b:
                print(
                    "Erro: O valor inicial do intervalo deve ser menor que o valor final.")
                continue
            return  a, b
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
    print(f"Houve {len(trocas)} trocas de sinais no intervalo [{a}, {b}].")
    for inicio, fim, tipo in trocas:
        print(f"Intervalo: [{inicio}, {fim}] - {tipo}")
    return trocas
# Def que recebe a tolerância do usuário e retorna o valor da tolerância


def recebe_tolerancia():
    while True:
        try:
            tol = float(input("Digite a tolerância: ").replace(',', '.'))
            if tol <= 0:
                print("Erro: A tolerância deve ser um número positivo.")
                continue
            return tol
        except ValueError:
            print("Erro: Por favor, digite um número válido.")


def bisseccao(p, a, b, tol, max_iter=100):
    for i in range(1, max_iter+1):
        m = (a + b) / 2
        if p(m) == 0 or (b - a) / 2 < tol:
            return m, i
        if p(a) * p(m) < 0:
            b = m
        else:
            a = m
    return (a + b) / 2, max_iter


def main():
    p = receber_coeficientes()
    a, b = intervalodebusca()
    trocas = mudancadesinal(p, a, b)
    tol = recebe_tolerancia()

    for inicio, fim, tipo in trocas:
        if tipo == "Raiz exata":
            print(f"Raiz exata encontrada em x = {inicio}")
        else:
            raiz, iteracoes = bisseccao(p, inicio, fim, tol)
            print(
                f"Raiz aproximada em x = {raiz:.8f} após {iteracoes} iterações no intervalo [{inicio:.4f}, {fim:.4f}]")


if __name__ == "__main__":
    main()