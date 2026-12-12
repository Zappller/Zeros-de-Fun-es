from flask import Flask, request, jsonify
from flask_cors import CORS
from calculo import resolver

app = Flask(__name__)
CORS(app)  # permite o front-end (outra porta/domínio) chamar a API


@app.post("/api/raizes")
def raizes():
    dados = request.get_json(silent=True) or {}
    try:
        resultado = resolver(
            dados.get("coeficientes"),
            dados.get("a"),
            dados.get("b"),
            dados.get("tolerancia"),
        )
    except ValueError as e:
        return jsonify({"erro": str(e)}), 400
    return jsonify(resultado)


if __name__ == "__main__":
    app.run(debug=True)
