import os

class Config:
    # MySQL Database Configuration
    # Mirrors the Spring Boot datasource settings provided by the user
    DB_HOST     = os.getenv("DB_HOST",     "localhost")
    DB_PORT     = os.getenv("DB_PORT",     "3306")
    DB_NAME     = os.getenv("DB_NAME",     "ecommerce")
    DB_USER     = os.getenv("DB_USER",     "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "nikhil")

    SQLALCHEMY_DATABASE_URI = (
        f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Flask security credentials (mirroring spring.security props)
    API_USERNAME = os.getenv("API_USERNAME", "nikhil")
    API_PASSWORD = os.getenv("API_PASSWORD", "4444")

    SECRET_KEY = os.getenv("SECRET_KEY", "super-secret-registration-key-2024")
    DEBUG = True
