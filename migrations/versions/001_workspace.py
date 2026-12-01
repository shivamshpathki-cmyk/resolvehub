from alembic import op
import sqlalchemy as sa

revision = "001_workspace"
down_revision = None


def upgrade():
    op.create_table("sessions", sa.Column("id", sa.Text, primary_key=True),
                    sa.Column("expires", sa.BigInteger, nullable=False),
                    sa.Column("role", sa.Text, nullable=False))
    op.create_table("tickets", sa.Column("id", sa.Text, primary_key=True),
                    sa.Column("sid", sa.Text, sa.ForeignKey("sessions.id", ondelete="CASCADE"), nullable=False),
                    sa.Column("version", sa.Integer, nullable=False), sa.Column("data", sa.Text, nullable=False))
    op.create_index("ticket_workspace", "tickets", ["sid"])


def downgrade():
    op.drop_table("tickets")
    op.drop_table("sessions")
