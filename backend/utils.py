from pymongo.errors import PyMongoError


def run_transaction(db, operations):
    with db.client.start_session() as session:
        with session.start_transaction():
            try:
                response = operations(session)
                session.commit_transaction()
                return response
            except PyMongoError as e:
                session.abort_transaction()
                raise e
