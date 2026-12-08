package io.nology.events.user.factory;

public class UserTestFactoryOptions {

    String email;
    String firstName;
    String lastName;
    String password;

    private UserTestFactoryOptions(Builder builder) {
        this.email = builder.email;
        this.firstName = builder.firstName;
        this.lastName = builder.lastName;
        this.password = builder.password;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static final class Builder {
        private String email;
        private String firstName;
        private String lastName;
        private String password;

        public Builder email(String email) {
            this.email = email;
            return this;
        }

        public Builder firstName(String firstName) {
            this.firstName = firstName;
            return this;
        }

        public Builder lastName(String lastName) {
            this.lastName = lastName;
            return this;
        }

        public Builder password(String password) {
            this.password = password;
            return this;
        }

        public UserTestFactoryOptions build() {
            return new UserTestFactoryOptions(this);
        }
    }
}
