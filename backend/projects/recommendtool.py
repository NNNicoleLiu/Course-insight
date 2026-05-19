from sentence_transformers import SentenceTransformer, util
from sentence_transformers.util import cos_sim
from database import db
import math
from datetime import datetime


def projectRecommend(user_mail):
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

    projects = db["Projects"].find({})
    project_skills = []
    pid = []
    for p in projects:
        pid.append(p["pid"])
        if len(p["required_knowledge"]) == 0:
            project_skills.append(["", ""])
        elif len(p["required_knowledge"]) == 1:
            project_skills.append(["".join(p["required_knowledge"]), ""])
        else:
            project_skills.append(p["required_knowledge"])
    embeddings1 = model.encode(user_keywords, convert_to_tensor=True)
    embeddings2 = model.encode(project_skills, convert_to_tensor=True)
    cosine_scores = cos_sim(embeddings2, embeddings1)
    result = dict()
    for i in range(0, len(pid)):
        result[pid[i]] = round(cosine_scores[i][0].item(), 2)
    sorted_projects = sorted(result.items(), key=lambda item: item[1], reverse=True)
    sorted_pid = [[pid, score] for pid, score in sorted_projects]
    projects_names = []
    for i in sorted_pid:
        pro = db["Projects"].find_one({"pid": i[0]})
        title = pro.get("title")
        pro_skill = pro.get("required_knowledge")
        team_formation = pro.get("team_formation")
        user_skill = user.get("skill_summary")

        skill_gap = [
            s
            for s in pro_skill
            if s.lower() not in [u.lower() for u in user.get("skill_summary")]
        ]

        required_skill = [
            s
            for s in user.get("skill_summary")
            if s.lower() in [u.lower() for u in pro_skill]
        ]
        r_set = set(required_skill)
        required_skill = [i for i in r_set]
        gap_score = len(skill_gap)
        user_score = len(user_skill)
        pro_score = len(pro_skill)

        if pro_score == 0 or user_score == 0:
            score = 1
        if skill_gap == pro_skill:
            score = 1
        else:

            skill_gap_score = round(len(required_skill) / pro_score, 2)

            score = round(i[1] * 2 + skill_gap_score * 7 + 1, 2)
        deadline = pro["deadline"]
        current_time = datetime.now()
        projects_names.append(
            {
                "pid": i[0],
                "score": score,
                "skill gap": skill_gap,
                "Skills that match the project": required_skill,
                "title": title,
                "team_formation": team_formation,
                "owner": pro["owner"],
                "contact": pro["contact"],
                "current": pro["current"],
                "deadline": str(deadline),
                "limit": pro["limit"],
                "min": pro["min"],
                "max": pro["max"],
                "background": pro["background"],
                "scope": pro["scope"],
                "required_knowledge": pro["required_knowledge"],
                "outcome": pro["outcome"],
                "team_formation": pro["team_formation"],
                "member": pro["member"],
                "Required Knowledge and skills": pro["Required Knowledge and skills"],
                "relevant_courses": pro["relevant_courses"],
            }
        )

    sorted_projects = sorted(projects_names, key=lambda x: x["score"], reverse=True)

    return sorted_projects


def projectStudentRecommend(pid):
    model_path = "paraphrase-MiniLM-L6-v2"
    model = SentenceTransformer(model_path)
    project = db["Projects"].find_one({"pid": pid})
    project_keywords = []
    if len(project.get("required_knowledge")) == 0:
        project_keywords.append([" ", " "])
    elif len(project.get("required_knowledge")) == 1:
        project_keywords.append(["".join(project.get("required_knowledge")), ""])
    else:
        project_keywords.append(project.get("required_knowledge"))
    studentmailss = db["projectApply"].find_one({"pid": pid})["applylist"]
    studentmails = [i["user"] for i in studentmailss]
    students = db["UserProfile"].find({"mail": {"$in": studentmails}})
    student_skills = []
    student_mail = []
    if len(studentmails) == 0:
        return "no user apply this project!"
    for student in students:
        student_mail.append(student["mail"])
        if len(student["keywords"]) == 0:
            student_skills.append([" ", " "])
        elif len(student["keywords"]) == 1:
            student_skills.append(["".join(student.get("keywords")), ""])
        else:
            student_skills.append(student.get("keywords"))

    embeddings1 = model.encode(project_keywords, convert_to_tensor=True)
    embeddings2 = model.encode(student_skills, convert_to_tensor=True)
    scores = cos_sim(embeddings1, embeddings2)
    result = dict()
    for i in range(0, len(student_mail)):
        result[student_mail[i]] = round(scores[0][i].item(), 2)
    sorted_projects = sorted(result.items(), key=lambda item: item[1], reverse=True)
    sorted_student = [[mail, score] for mail, score in sorted_projects]
    student_return = []
    for i in sorted_student:
        mail = i[0]
        student_profile = db["UserProfile"].find_one({"mail": mail})
        pro_skill = project["required_knowledge"]
        skill_gap = [
            s
            for s in pro_skill
            if s.lower()
            not in [u.lower() for u in student_profile.get("skill_summary")]
        ]
        not_satisfy_skill = [
            i for i in student_profile.get("skill_summary") if i in skill_gap
        ]
        required_skill = [
            s
            for s in student_profile.get("skill_summary")
            if s.lower() in [u.lower() for u in pro_skill]
        ]
        r_set = set(required_skill)
        required_skill = [i for i in r_set]
        gap_score = len(skill_gap)
        user_score = len(student_profile.get("skill_summary"))
        pro_score = len(pro_skill)

        if pro_score == 0 or user_score == 0:
            score = 1
        if skill_gap == pro_skill:
            score = 1
        else:
            if skill_gap:
                satisfy_score = round(len(not_satisfy_skill) / len(skill_gap), 2)
            else:
                satisfy_score = 0
            s_weight = satisfy_score * 8
            skill_gap_weight = 8 - s_weight
            skill_gap_score = round(len(required_skill) / pro_score, 2)
            if skill_gap_score > 1:
                skill_gap_score = 1
            score = round(
                i[1] * 2
                + skill_gap_score * skill_gap_weight
                + s_weight * satisfy_score,
                2,
            )

        profile = {
            "mail": mail,
            "name": student_profile["username"],
            "score": score,
            "skill_gap": skill_gap,
            "skills that match your project": required_skill,
        }
        student_return.append(profile)

    sorted_projects = sorted(student_return, key=lambda x: x["score"], reverse=True)
    return sorted_projects


def projectGroupRecommend(pid):
    model_path = "paraphrase-MiniLM-L6-v2"
    model = SentenceTransformer(model_path)
    project = db["Projects"].find_one({"pid": pid})
    project_keywords = []
    if len(project.get("required_knowledge")) == 0:
        project_keywords.append([" ", " "])
    elif len(project.get("required_knowledge")) == 1:
        project_keywords.append(["".join(project.get("required_knowledge")), ""])
    else:
        project_keywords.append(project.get("required_knowledge"))
    gids = db["projectApply"].find_one({"pid": pid})["group"]
    groups = db["group"].find({"gid": {"$in": gids}})
    group_skills = []
    gid = []
    if len(gids) == 0:
        return "no user apply this project!"
    for group in groups:
        gid.append(group["gid"])
        if len(group["keywords"]) == 0:
            group_skills.append([" ", " "])
        elif len(group["keywords"]) == 1:
            group_skills.append(["".join(group.get("keywords")), ""])
        else:
            group_skills.append(group.get("keywords"))
    embeddings1 = model.encode(project_keywords, convert_to_tensor=True)
    embeddings2 = model.encode(group_skills, convert_to_tensor=True)
    scores = cos_sim(embeddings1, embeddings2)
    result = dict()
    for i in range(0, len(gid)):
        result[gid[i]] = round(scores[0][i].item(), 2)
    sorted_projects = sorted(result.items(), key=lambda item: item[1], reverse=True)
    sorted_group = [[mail, score] for mail, score in sorted_projects]
    group_return = []
    for i in sorted_group:
        gid = i[0]
        group_formation = db["group"].find_one({"gid": gid})
        pro_skill = group_formation["project_required_knowledge"]
        skill_gap = [
            s
            for s in pro_skill
            if s.lower()
            not in [u.lower() for u in group_formation.get("skill_summary")]
        ]

        required_skill = [
            s
            for s in group_formation.get("skill_summary")
            if s.lower() in [u.lower() for u in pro_skill]
        ]
        r_set = set(required_skill)
        required_skill = [i for i in r_set]
        gap_score = len(skill_gap)
        user_score = len(group_formation.get("skill_summary"))
        pro_score = len(pro_skill)

        if pro_score == 0 or user_score == 0:
            score = 1
        if skill_gap == pro_skill:
            score = 1
        else:
            skill_gap_score = round(len(required_skill) / pro_score, 2)
            score = round(i[1] * 2 + skill_gap_score * 7 + 1, 2)
        # ------------------------------------------

        profile = {
            "gid": gid,
            "name": group_formation["name"],
            "score": score,
            "skill_gap": group_formation["skill_gap"],
            "skill_that_match_your project": required_skill,
            "description": group_formation["description"],
            "status": group_formation["status"],
            "members": group_formation["members"],
            "leader": group_formation["leader"],
            "current": group_formation["current"],
            "min": group_formation["min"],
            "max": group_formation["max"],
            "deadline": str(group_formation["deadline"]),
        }
        group_return.append(profile)

    sorted_g = sorted(group_return, key=lambda x: x["score"], reverse=True)
    final_return = [i for i in sorted_g if i["status"] != "Approved"]
    return final_return
