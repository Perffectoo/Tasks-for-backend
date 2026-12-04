import type {
    Model,
    PopulateOptions,
    ProjectionType,
    QueryFilter,
    QueryOptions,
    UpdateQuery
} from "mongoose";

export abstract class DBRepository<T> {

    constructor(public readonly model: Model<T>) {}

    create = async (data: Partial<T>) => {
        return await this.model.create([data]);
    }

    findOne = async (
        filter: QueryFilter<T>,
        projection?: ProjectionType<T>,
        options: QueryOptions<T> = {}
    ) => {
        return await this.model.findOne(filter, projection, options);
    }

    find = async (
        filter: QueryFilter<T>,
        options: QueryOptions<T> = {}
    ) => {

        let query = this.model.find(filter);

        if (options.select) {
            query = query.select(options.select);
        }

        if (options.limit !== undefined) {
            query = query.limit(options.limit);
        }

        if (options.skip !== undefined) {
            query = query.skip(options.skip);
        }

        if (options.populate) {
            query = query.populate(
                options.populate as PopulateOptions
            );
        }

        return await query.exec();
    }

    findById = async (
        id: any,
        projection?: ProjectionType<T>,
        options: QueryOptions<T> = {}
    ) => {
        return await this.model.findById(id, projection, options);
    }

    findByIdAndUpdate = async (
        id: any,
        update: UpdateQuery<T>,
        options: QueryOptions<T> = {}
    ) => {
        return await this.model.findByIdAndUpdate(id, update, {
            new: true,
            runValidators: true,
            ...options
        });
    }

    findOneAndUpdate = async (
        filter: QueryFilter<T>,
        update: UpdateQuery<T>,
        options: QueryOptions<T> = {}
    ) => {
        return await this.model.findOneAndUpdate(filter, update, {
            new: true,
            runValidators: true,
            ...options
        });
    }

    deleteMany = async (filter: QueryFilter<T>) => {
        return await this.model.deleteMany(filter);
    }
}