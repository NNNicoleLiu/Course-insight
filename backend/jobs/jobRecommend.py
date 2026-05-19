from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim


@job_ns.route("/recommend")
class GetJobRecommend(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth")
    def get(self):
        """
        return the recommend job list
        """
        current_user = get_jwt_identity()
        current_email = current_user["mail"]
        current_role = current_user["role"]

        if current_role != "student":
            return {"message": "Only students can get job recommendations!"}, 403
        cache = db["cache"].find_one({"user": current_email})
        current_skill = db["UserProfile"].find_one({"mail": current_email})[
            "skill_summary"
        ]

        if not current_skill:
            # return {"message":"You do not have any skills right now! Please add skill summary or completed courses first!"},400
            return {
                "message": "You do not have any skills right now! Please add skill summary or completed courses first!"
            }, 200
        job_length = db["Jobs"].count_documents({})
        if (
            not cache
            or "job_length" not in cache
            or "job" not in cache
            or "skill_summary_job" not in cache
        ):
            result = self.jobRecommend(current_email)[:10]
            db.cache.update_one(
                {"user": current_email},
                {
                    "$set": {
                        "job_length": job_length,
                        "skill_summary_job": current_skill,
                        "job": result,
                    }
                },
                upsert=True,
            )
            return {"list": result}, 200

        cache_skill = cache["skill_summary_job"]
        cache_length = cache.get("job_length")
        if cache_skill != current_skill or cache_length != job_length:
            result = self.jobRecommend(current_email)[:10]
            db.cache.update_one(
                {"user": current_email},
                {
                    "$set": {
                        "job_length": job_length,
                        "skill_summary_job": current_skill,
                        "job": result,
                    }
                },
                upsert=True,
            )
            return {"list": result}, 200
        else:
            return {"list": cache["job"]}, 200

    def jobRecommend(self, user_mail):
        model_path = "paraphrase-MiniLM-L6-v2"
        model = SentenceTransformer(model_path)
        user = db["UserProfile"].find_one({"mail": user_mail})
        user_keywords = []
        if len(user.get("keywords")) == 1:
            user_keywords.append(["".join(user.get("keywords")), ""])
        elif len(user.get("keywords")) == 0:
            user_keywords.append(["", ""])
        else:
            user_keywords.append(user.get("keywords"))

        jobs = db["Jobs"].find({})
        job_skills = []
        job_id = []
        for j in jobs:
            job_id.append(j["job_id"])
            if len(j["skills"]) == 0:
                job_skills.append(["", ""])
            elif len(j["skills"]) == 1:
                job_skills.append(["".join(j["skills"]), ""])
            else:
                job_skills.append(j["skills"])

        embeddings1 = model.encode(user_keywords, convert_to_tensor=True)
        embeddings2 = model.encode(job_skills, convert_to_tensor=True)
        cosine_scores = cos_sim(embeddings2, embeddings1)
        result = dict()
        for i in range(0, len(job_id)):
            result[job_id[i]] = round(cosine_scores[i][0].item(), 2)
        sorted_jobs = sorted(result.items(), key=lambda item: item[1], reverse=True)
        sorted_job_id = [[job_id, score] for job_id, score in sorted_jobs]
        jobs_names = []
        for i in sorted_job_id:
            job = db["Jobs"].find_one({"job_id": i[0]})
            title = job.get("title")
            job_skill = job.get("skills")
            user_skill = user.get("skill_summary")
            skill_gap = [
                s
                for s in job_skill
                if s.lower() not in [u.lower() for u in user.get("skill_summary")]
            ]
            required_skill = [
                s
                for s in user.get("skill_summary")
                if s.lower() in [u.lower() for u in job_skill]
            ]
            r_set = set(required_skill)
            required_skill = [i for i in r_set]
            gap_score = len(skill_gap)
            user_score = len(user_skill)
            pro_score = len(job_skill)

            if pro_score == 0 or user_score == 0:
                score = 1
            if skill_gap == job_skill:
                score = 1
            else:

                skill_gap_score = round(len(required_skill) / pro_score, 2)
                # if gap_score==0:
                #     skill_gap_score=1
                # gap_percent=skill_gap_score*10
                # match_percent=10-gap_percent
                score = round(i[1] * 2 + skill_gap_score * 7 + 1, 2)

            jobs_names.append(
                {
                    "job_id": i[0],
                    "score": score,
                    # "skill_gap_score":skill_gap_score,
                    "skill gap": skill_gap
                    if isinstance(skill_gap, list)
                    else skill_gap.split(","),
                    "Skills that match the job": required_skill
                    if isinstance(required_skill, list)
                    else required_skill.split(","),
                    "title": title,
                    "company_name": job.get("company_name"),
                    "description": job["description"],
                    "location": job["location"],
                    "application_url": job["application_url"],
                    "formatted_experience_level": job["formatted_experience_level"],
                    "work_type": job["work_type"],
                    "salary": job["salary"],
                    "skills": job["skills"],
                    "time": job["time"],
                    "job_id": job["job_id"],
                    "created_by": job["created_by"],
                }
            )

        sorted_projects = sorted(jobs_names, key=lambda x: x["score"], reverse=True)
        # return projects_names
        return sorted_projects
