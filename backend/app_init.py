from flask import Flask
from flask_mail import Mail
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_session import Session
from datetime import timedelta
from dotenv import load_dotenv
import os

from auth import auth
from courses import courses
from projects import projects
from profiles import profiles
from group import group
from mailbox import mailbox
from jobs import jobs
from admin import admin
from jwt_utils import init_jwt


def create_app():
    load_dotenv()
    app = Flask(__name__)
    CORS(app)

    app.config["MAIL_SERVER"] = "smtp.163.com"
    app.config["MAIL_PORT"] = 465
    app.config["MAIL_USERNAME"] = os.environ["EMAIL_USERNAME"]
    app.config["MAIL_PASSWORD"] = os.environ["EMAIL_PASSWORD"]
    app.config["MAIL_USE_TLS"] = False
    app.config["MAIL_USE_SSL"] = True
    app.config["JWT_SECRET_KEY"] = os.environ["SECRET_KEY"]
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=5)

    mail = Mail(app)
    jwt = JWTManager(app)
    init_jwt(app)

    app.register_blueprint(auth, url_prefix="/auth")
    app.register_blueprint(courses, url_prefix="/courses")
    app.register_blueprint(projects, url_prefix="/projects")
    app.register_blueprint(admin, url_prefix="/admin")
    app.register_blueprint(profiles, url_prefix="/profiles")
    app.register_blueprint(group, url_prefix="/group")
    app.register_blueprint(mailbox, url_prefix="/mailbox")
    app.register_blueprint(jobs, url_prefix="/jobs")

    return app
