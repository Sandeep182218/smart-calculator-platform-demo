from __future__ import annotations

import math
import operator
import os
from typing import Any

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

OPERATIONS = {
    "+": operator.add,
    "-": operator.sub,
    "*": operator.mul,
    "/": operator.truediv,
}


@app.route("/")
def home() -> str:
    return render_template(
        "index.html",
        environment=os.getenv("APP_ENV", "Local"),
        version=os.getenv("APP_VERSION", "1.0.0"),
    )


@app.route("/api/calculate", methods=["POST"])
def calculate() -> tuple[Any, int] | Any:
    data = request.get_json(silent=True) or {}

    try:
        first_number = float(data.get("firstNumber"))
        second_number = float(data.get("secondNumber"))
        operation = data.get("operation")

        if operation not in OPERATIONS:
            return jsonify({"error": "Unsupported operation"}), 400

        if operation == "/" and second_number == 0:
            return jsonify({"error": "Cannot divide by zero"}), 400

        result = OPERATIONS[operation](first_number, second_number)

        return jsonify(
            {
                "firstNumber": first_number,
                "secondNumber": second_number,
                "operation": operation,
                "result": format_number(result),
            }
        )

    except (TypeError, ValueError):
        return jsonify({"error": "Please enter valid numbers"}), 400


@app.route("/api/square-root", methods=["POST"])
def square_root() -> tuple[Any, int] | Any:
    data = request.get_json(silent=True) or {}

    try:
        number = float(data.get("number"))

        if number < 0:
            return jsonify(
                {"error": "Square root cannot be calculated for a negative number"}
            ), 400

        result = math.sqrt(number)

        return jsonify(
            {
                "number": number,
                "result": format_number(result),
            }
        )

    except (TypeError, ValueError):
        return jsonify({"error": "Please enter a valid number"}), 400


@app.route("/api/percentage", methods=["POST"])
def percentage() -> tuple[Any, int] | Any:
    data = request.get_json(silent=True) or {}

    try:
        percentage_value = float(data.get("percentage"))
        number = float(data.get("number"))

        result = percentage_value / 100 * number

        return jsonify(
            {
                "percentage": percentage_value,
                "number": number,
                "result": format_number(result),
            }
        )

    except (TypeError, ValueError):
        return jsonify({"error": "Please enter valid numbers"}), 400


@app.route("/health")
def health() -> Any:
    return jsonify(
        {
            "status": "UP",
            "application": "smart-calculator",
            "version": os.getenv("APP_VERSION", "1.0.0"),
        }
    )


def format_number(number: float) -> int | float:
    if number.is_integer():
        return int(number)

    return round(number, 8)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080, debug=False)