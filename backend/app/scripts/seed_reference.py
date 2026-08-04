"""Reference catalog data required in all environments (not demo workspace data)."""

from sqlalchemy.orm import Session

from app.domain.models import CreditProgram, Provider

PROVIDERS = [
    {"id": "gcp", "name": "Google Cloud", "short_name": "GCP", "color": "#4285F4", "icon": "cloud"},
    {"id": "aws", "name": "Amazon Web Services", "short_name": "AWS", "color": "#FF9900", "icon": "server"},
    {"id": "vercel", "name": "Vercel", "short_name": "Vercel", "color": "#000000", "icon": "triangle"},
    {"id": "railway", "name": "Railway", "short_name": "Railway", "color": "#0B0D0E", "icon": "train"},
    {"id": "supabase", "name": "Supabase", "short_name": "Supabase", "color": "#3ECF8E", "icon": "database"},
]

PROGRAMS = [
    ("gcp-trial", "gcp", "Google Cloud Free Trial", "trial", "$300 / 90 días", "Cuenta nueva de GCP", "https://cloud.google.com/free"),
    ("gcp-startup", "gcp", "Google for Startups Cloud Program", "startup", "Hasta $200,000", "Startup elegible con partner", "https://cloud.google.com/startup"),
    ("aws-free", "aws", "AWS Free Tier", "free-tier", "12 meses + always free", "Cuenta AWS nueva", "https://aws.amazon.com/free/"),
    ("aws-activate", "aws", "AWS Activate", "startup", "$1,000 – $100,000", "Startup con aceleradora o VC", "https://aws.amazon.com/activate/"),
    ("aws-educate", "aws", "AWS Educate", "education", "~$100–$200", "Estudiante o docente verificado", "https://aws.amazon.com/education/awseducate/"),
    ("vercel-hobby", "vercel", "Vercel Hobby Plan", "free-tier", "Deploy ilimitado (límites de uso)", "Proyectos personales", "https://vercel.com/docs/plans/hobby"),
    ("vercel-startups", "vercel", "Vercel for Startups", "startup", "Créditos variables", "Startup en programa partner", "https://vercel.com/startups"),
    ("railway-trial", "railway", "Railway Trial", "trial", "$5 / 30 días", "Cuenta nueva", "https://railway.app/pricing"),
    ("railway-referral", "railway", "Railway Referral", "referral", "$5 por referral", "Invitar usuarios con link oficial", "https://railway.app/referral"),
    ("supabase-free", "supabase", "Supabase Free Tier", "free-tier", "2 proyectos gratis", "Cuenta Supabase", "https://supabase.com/pricing"),
]


def seed_reference(db: Session) -> None:
    for row in PROVIDERS:
        db.merge(Provider(**row))
    db.flush()

    for row in PROGRAMS:
        db.merge(
            CreditProgram(
                id=row[0],
                provider_id=row[1],
                name=row[2],
                type=row[3],
                credit_amount=row[4],
                eligibility=row[5],
                official_url=row[6],
            )
        )
    db.commit()
