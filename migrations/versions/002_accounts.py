from alembic import op
import sqlalchemy as sa

revision = "002_accounts"
down_revision = "001_workspace"


def upgrade():
    op.create_table("accounts", sa.Column("name",sa.Text,primary_key=True),
                    sa.Column("password_hash",sa.Text,nullable=False),sa.Column("role",sa.Text,nullable=False),
                    sa.CheckConstraint("role IN ('employee','engineer','admin')"))
    op.add_column("sessions",sa.Column("account_name",sa.Text,sa.ForeignKey("accounts.name")))
    op.create_table("login_attempts",sa.Column("key",sa.Text,primary_key=True),
                    sa.Column("attempts",sa.Integer,nullable=False),sa.Column("until_ms",sa.BigInteger,nullable=False))
    op.create_table("admin_audit",sa.Column("id",sa.Integer,primary_key=True),
                    sa.Column("actor",sa.Text,nullable=False),sa.Column("detail",sa.Text,nullable=False),sa.Column("at_ms",sa.BigInteger,nullable=False))
    op.execute("INSERT INTO sessions(id,expires,role) VALUES ('team-workspace',9223372036854775807,'workspace')")


def downgrade():
    op.execute("DELETE FROM sessions WHERE id='team-workspace'")
    op.drop_table("admin_audit")
    op.drop_table("login_attempts")
    op.drop_column("sessions","account_name")
    op.drop_table("accounts")
