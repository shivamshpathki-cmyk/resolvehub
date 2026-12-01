import sqlalchemy as sa
from alembic import op
revision="003_articles"
down_revision="002_accounts"


def upgrade():
    op.create_table("articles",sa.Column("key",sa.Text,primary_key=True),
                    sa.Column("sid",sa.Text,sa.ForeignKey("sessions.id",ondelete="CASCADE"),nullable=False),
                    sa.Column("data",sa.Text,nullable=False),sa.Column("version",sa.Integer,nullable=False))
    op.create_index("article_workspace","articles",["sid"])


def downgrade():
    op.drop_table("articles")
