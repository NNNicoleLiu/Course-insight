from flask_jwt_extended import JWTManager
from database import db

jwt = JWTManager()

revoked_tokens = set()


@jwt.token_in_blocklist_loader
def check_if_token_in_blacklist(jwt_header, jwt_data):
    jti = jwt_data["jti"]

    return db["revoked_tokens"].find_one({"jti": jti})


def init_jwt(app):

    jwt.init_app(app)
