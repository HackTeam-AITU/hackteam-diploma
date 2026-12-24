create table users (
    id            uuid         primary key,
    email         varchar(254) not null,
    password_hash varchar(255) not null,
    full_name     varchar(100) not null,
    created_at    timestamptz  not null,
    constraint uq_users_email unique (email)
);

-- Platform-level roles only. "Team leader" is a role inside a team, not here.
create table user_roles (
    user_id uuid        not null references users (id) on delete cascade,
    role    varchar(20) not null,
    primary key (user_id, role),
    constraint ck_user_roles_role
        check (role in ('PARTICIPANT', 'ORGANIZER', 'MENTOR', 'JUDGE', 'ADMIN'))
);

create table audit_events (
    id          bigint generated always as identity primary key,
    occurred_at timestamptz  not null,
    actor_id    uuid         not null references users (id),
    action      varchar(50)  not null,
    target_id   uuid         not null,
    details     varchar(500) not null
);
