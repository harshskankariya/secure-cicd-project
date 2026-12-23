BEGIN;

CREATE TABLE auth_sessions (

    session_id UUID PRIMARY KEY,

    user_id BIGINT NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    refresh_jti UUID NOT NULL UNIQUE,

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    expires_at TIMESTAMPTZ NOT NULL,

    last_used_at TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    revoked_at TIMESTAMPTZ,

    CONSTRAINT valid_session_expiry
        CHECK (expires_at > created_at)

);

CREATE INDEX idx_auth_sessions_user_id
ON auth_sessions(user_id);

INSERT INTO schema_migrations (version)
VALUES ('002_create_auth_sessions');

COMMIT;