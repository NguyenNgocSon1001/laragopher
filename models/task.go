package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
)

type TaskStatus string

const (
	TaskStatusTodo       TaskStatus = "todo"
	TaskStatusInProgress TaskStatus = "in_progress"
	TaskStatusDone       TaskStatus = "done"
)

type Task struct {
	ID          int64      `json:"id"`
	UserID      int64      `json:"user_id"`
	Title       string     `json:"title"`
	Description *string    `json:"description"`
	Status      TaskStatus `json:"status" db:",default"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`

	User *User `json:"user,omitzero" model:"belongs_to"`
}

func ViewTask(task *Task) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == task.UserID)
	}
}

func UpdateTask(task *Task) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == task.UserID)
	}
}

func DeleteTask(task *Task) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.ID == task.UserID)
	}
}
