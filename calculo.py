import numpy as np
from numpy.polynomial import Polynomial


def criar_polinomio(coef):
    """coef: lista do maior grau para o termo constante."""
    if not isinstance(coef, list) or not all(
        isinstance(c, (int, float)) and not isinstance(c, bool) for c in coef
    ):
        raise ValueError("Os coeficientes devem ser uma lista de números.")
    if len(coef) < 2:
        raise ValueError("Informe pelo menos dois coeficientes.")
    if len(coef) > 10:
        raise ValueError("Informe no máximo 10 coeficientes.")
    if coef[0] == 0:
        raise ValueError("O coeficiente do termo de maior grau não pode ser zero.")
    if any(abs(c) > 1e6 for c in coef):
        raise ValueError("Os coeficientes devem ter valor absoluto menor ou igual a 1e6.")
    return Polynomial(coef[::-1])


def validar_intervalo(a, b):
    if not all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in (a, b)):
        raise ValueError("O intervalo deve conter dois números.")
    if a >= b:
        raise ValueError("O valor inicial do intervalo deve ser menor que o final.")
    if abs(a) > 1e6 or abs(b) > 1e6:
        raise ValueError("O intervalo deve estar entre -1e6 e 1e6.")


def validar_tolerancia(tol):
    if not isinstance(tol, (int, float)) or isinstance(tol, bool) or tol <= 0:
        raise ValueError("A tolerância deve ser um número positivo.")
    if tol < 1e-12:
        raise ValueError("A tolerância deve ser maior ou igual a 1e-12.")


def mudancadesinal(p, a, b, n=1000):
    xs = np.linspace(a, b, n + 1)
    sinais = np.sign(p(xs))
    trocas = []
    for i in range(len(xs) - 1):
        if sinais[i] == 0:
            trocas.append({"inicio": float(xs[i]), "fim": float(xs[i]), "tipo": "Raiz exata"})
        elif sinais[i] * sinais[i + 1] < 0:
            trocas.append({"inicio": float(xs[i]), "fim": float(xs[i + 1]), "tipo": "Troca de sinal"})
    if sinais[-1] == 0:
        trocas.append({"inicio": float(xs[-1]), "fim": float(xs[-1]), "tipo": "Raiz exata"})
    return trocas


def bisseccao(p, a, b, tol, max_iter=100):
    for i in range(1, max_iter + 1):
        m = (a + b) / 2
        if p(m) == 0 or (b - a) / 2 < tol:
            return m, i
        if p(a) * p(m) < 0:
            b = m
        else:
            a = m
    return (a + b) / 2, max_iter


def resolver(coef, a, b, tol):
    p = criar_polinomio(coef)
    validar_intervalo(a, b)
    validar_tolerancia(tol)

    raizes = []
    for t in mudancadesinal(p, a, b):
        if t["tipo"] == "Raiz exata":
            raizes.append({"raiz": t["inicio"], "iteracoes": 0, "intervalo": [t["inicio"], t["fim"]], "tipo": t["tipo"]})
        else:
            raiz, it = bisseccao(p, t["inicio"], t["fim"], tol)
            raizes.append({"raiz": raiz, "iteracoes": it, "intervalo": [t["inicio"], t["fim"]], "tipo": t["tipo"]})

    return {"quantidade": len(raizes), "raizes": raizes}