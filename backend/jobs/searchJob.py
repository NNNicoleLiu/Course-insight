from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from database import db
from pymongo import ReturnDocument

# Get All Jobs
@job_ns.route("/search")
class search(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth", params={"bytime": "sort by time"})
    def get(self):
        # data=request.get_json()
        # keyword=data['keyword']

        keyword = request.args.get("keyword", "")
        # bytime = request.args.get('bytime', 1)
        query = {
            "$or": [
                {"title": {"$regex": keyword, "$options": "i"}},
                {"company_name": {"$regex": keyword, "$options": "i"}},
                # {"skills": {"$in": [keyword]}},
                {"location": {"$regex": keyword, "$options": "i"}},
                {"job_id": {"$regex": keyword, "$options": "i"}},
            ]
        }
        jobs = db["Jobs"].find(query)

        returnList = []
        for document in jobs:
            re = {
                "company_name": document.get("company_name"),
                "title": document["title"],
                "description": document["description"],
                "location": document["location"],
                "application_url": document["application_url"],
                "formatted_experience_level": document["formatted_experience_level"],
                "work_type": document["work_type"],
                "salary": document["salary"],
                "skills": document["skills"],
                "time": document["time"],
                "job_id": document["job_id"],
                "created_by": document["created_by"],
            }
            returnList.append(re)

        bytime = int(request.args.get("bytime", 1))
        if bytime == -1:
            returnList.reverse()
        return {"Jobs": returnList}, 200
