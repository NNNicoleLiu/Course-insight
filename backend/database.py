from pymongo import MongoClient
import os
from werkzeug.local import LocalProxy
from dotenv import load_dotenv

load_dotenv()


def get_client():
    connect_string = os.environ["MONGODB_URI"]
    if not connect_string:
        raise ValueError("Environment variable MONGODB_URI is not set.")
    return MongoClient(connect_string)


def get_database():
    client = get_client()
    db = client["Abandon"]
    return db


def get_collection(database_name, collction_name):
    return database_name[collction_name]


db = get_database()
