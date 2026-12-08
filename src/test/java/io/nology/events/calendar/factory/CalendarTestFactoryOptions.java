package io.nology.events.calendar.factory;

import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.user.entities.User;

public class CalendarTestFactoryOptions {

    String name;
    CalendarColor color;
    User user;

    private CalendarTestFactoryOptions(Builder builder) {
        this.name = builder.name;
        this.color = builder.color;
        this.user = builder.user;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static final class Builder {
        private String name;
        private CalendarColor color;
        private User user;

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder color(CalendarColor color) {
            this.color = color;
            return this;
        }

        public Builder user(User user) {
            this.user = user;
            return this;
        }

        public CalendarTestFactoryOptions build() {
            return new CalendarTestFactoryOptions(this);
        }
    }
}
