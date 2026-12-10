from flask import Flask, request, jsonify
from . import db
from .progress import InvalidProgress, valid_code


def create_app():

    app = Flask(__name__, static_folder="web", static_url_path="")

    db.init_database()

    @app.route("/")
    def home():
        return app.send_static_file("menu.html")

    @app.get("/api/items")
    def get_items():
        return jsonify(db.list_items())

    @app.post("/api/new_game")
    def new_game():
        try:
            code = db.new_game()
        except db.SaveConflict as error:
            return jsonify({"error": str(error)}), 409
        return jsonify({"code": code}), 201

    @app.route("/api/saves", methods=["POST"])
    def create_save():
        progress = request.get_json(silent=True)

        if not isinstance(progress, dict):
            return jsonify({"error": "Invalid JSON data"}), 400

        try:
            code = db.save_game(progress)
        except InvalidProgress as error:
            return jsonify({"error": str(error)}), 400
        except db.SaveConflict as error:
            return jsonify({"error": str(error)}), 409

        return jsonify({"code": code}), 201

    @app.post("/api/saves/<code>/confirm")
    def confirm_save(code):
        if not valid_code(code):
            return jsonify({"error": "Invalid save code"}), 400
        if not db.confirm_save(code):
            return jsonify({"error": "Save not found"}), 404
        return jsonify({"code": code}), 200

    @app.route("/api/saves/<code>", methods=["GET"])
    def get_save(code):
        if not valid_code(code):
            return jsonify({"error": "Invalid save code"}), 400

        progress = db.load_game(code)

        if progress is None:
            return jsonify({"error": "Save not found"}), 404

        return jsonify(progress), 200

    return app
