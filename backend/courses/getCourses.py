from flask import request, jsonify
from courses import course_ns
from flask_restx import Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from .tools import scraper
from database import db
from datetime import datetime, timedelta


@course_ns.route("/getlength")
class getCoursesLength(Resource):
    @jwt_required()
    @course_ns.doc(security="Bearer Auth")
    def get(self):
        length = db["courses"].count_documents({})
        return {"length": length}, 200


@course_ns.route("/get")
class getCourses(Resource):
    @jwt_required()
    @course_ns.doc(
        security="Bearer Auth",
        params={
            "page": "Page number",
            "per_page": "Items per page",
            "bytime": "sort by time",
            "bytitle": "sort by title",
        },
    )
    def get(self):
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 10))
        bytime = int(request.args.get("bytime", 1))
        bytitle = int(request.args.get("bytitle", 1))
        length = db["courses"].count_documents({})
        if page * per_page > length:
            return {"message": "out of range"}, 200
        collection = db["courses"]
        skip_count = (page - 1) * per_page
        cursor = (
            collection.find()
            .sort([("_id", bytime), ("title", bytitle)])
            .skip(skip_count)
            .limit(per_page)
        )
        if bytitle == -1:
            cursor = (
                collection.find()
                .sort("title", bytitle)
                .skip(skip_count)
                .limit(per_page)
            )
        elif bytime == -1:
            cursor = (
                collection.find().sort("_id", bytime).skip(skip_count).limit(per_page)
            )
        else:
            cursor = (
                collection.find()
                .sort([("_id", bytime), ("title", bytitle)])
                .skip(skip_count)
                .limit(per_page)
            )

        messages = []

        for document in cursor:
            message = {
                "title": document["title"],
                "cid": document["id"],
                "summary": document["summary"],
                "keywords": document["keyword"],
                "time": document["time"],
                "skill_summary": document["skill_summary"],
            }
            messages.append(message)
        return {"course_list": messages}, 200
