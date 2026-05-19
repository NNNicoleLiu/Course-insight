from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from database import db
from bson import ObjectId

# Edit a Job
# Admin and Academic ONLY
@job_ns.route("/edit")
class EditJob(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth")
    def put(self):
        current_user = get_jwt_identity()
        if current_user["role"] == "student":
            return {"message": "Unauthorized. Student user cannot edit job."}, 401
        user_mail = current_user.get("mail")

        collection = db["Jobs"]
        data = request.get_json()

        job_id = data.get("job_id")
        job_data = data.get("job")

        if user_mail != job_data.get("created_by") and current_user["role"] != "admin":
            return {
                "message": "Unauthorized. Only the creater or admin user can edit this job."
            }, 401

        if not job_id:
            return {"message": "Job_id is required."}, 400
        if not job_data:
            return {"message": "Job data is required."}, 400

        required_fields = [
            "company_name",
            "title",
            "description",
            "location",
            "application_url",
            "formatted_experience_level",
            "work_type",
            "salary",
            "skills",
        ]

        for field in required_fields:
            if field not in job_data:
                return {"message": f"{field} is required"}, 400

        current_time = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

        updated_job = {
            "company_name": job_data["company_name"],
            "title": job_data["title"],
            "description": job_data["description"],
            "location": job_data["location"],
            "application_url": job_data["application_url"],
            "formatted_experience_level": job_data["formatted_experience_level"],
            "work_type": job_data["work_type"],
            "salary": job_data["salary"],
            "skills": job_data["skills"],
            "time": current_time,
            "job_id": job_id,
            "created_by": user_mail,
        }

        result = collection.update_one({"job_id": job_id}, {"$set": updated_job})

        if result.matched_count == 0:
            return {"message": "No job found."}, 404
        return {"message": "Job updated successfully."}, 200
