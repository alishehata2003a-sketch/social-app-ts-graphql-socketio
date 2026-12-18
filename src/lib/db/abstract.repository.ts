import { Model, FilterQuery, QueryOptions, UpdateQuery } from "mongoose";

export abstract class AbstractRepository<T> {
    constructor(protected readonly model: Model<T>) {}

    create(data: Partial<T>) {
        return this.model.create(data);
    }

    getOne(filter: FilterQuery<T>) {
        return this.model.findOne(filter);
    }

    update(filter: FilterQuery<T>, newData: UpdateQuery<T>, options: QueryOptions<T> = {}) {
        return this.model.findOneAndUpdate(filter, newData, { new: true, runValidators: true, ...options });
    }
}
