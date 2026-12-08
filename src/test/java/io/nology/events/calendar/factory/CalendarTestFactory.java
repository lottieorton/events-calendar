package io.nology.events.calendar.factory;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.github.javafaker.Faker;

import io.nology.events.calendar.CalendarRepository;
import io.nology.events.calendar.entities.Calendar;
import io.nology.events.calendar.entities.CalendarColor;
import io.nology.events.user.entities.User;
import io.nology.events.user.factory.UserTestFactory;

@Component
@Profile("test")
public class CalendarTestFactory {

    private final CalendarRepository repo;
    private final Faker faker;
    private final UserTestFactory userFactory;

    public CalendarTestFactory(CalendarRepository repo, Faker faker, UserTestFactory userFactory) {
        this.repo = repo;
        this.faker = faker;
        this.userFactory = userFactory;
    }

    public long count() {
        return this.repo.count();
    }

    public Calendar build(CalendarTestFactoryOptions opts) {
        String name = opts.name != null ? opts.name : faker.options().option("Personal", "Social", "Family", "Work");
        CalendarColor color = opts.color != null ? opts.color : faker.options().option(CalendarColor.class);
        User user = opts.user != null ? opts.user : this.userFactory.create();
        Calendar calendar = new Calendar();
        calendar.setName(name);
        calendar.setColor(color);
        calendar.setUser(user);
        return calendar;
    }

    public Calendar build() {
        return build(emptyOpts());
    }

    public Calendar create(CalendarTestFactoryOptions opts) {
        Calendar calendar = this.build(opts);
        return this.repo.saveAndFlush(calendar);
    }

    public Calendar create(User user) {
        return create(CalendarTestFactoryOptions.builder().user(user).build());
    }

    public Calendar create() {
        return create(emptyOpts());
    }

    private CalendarTestFactoryOptions emptyOpts() {
        return CalendarTestFactoryOptions.builder().build();
    }
}
