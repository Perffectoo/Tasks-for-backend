//  User Class

class User {
    public id: number;
    public name: string;
    protected email: string;
    private password: string;
    private phone: string;
    private age: number;
    private notebooks: NoteBook[] = [];

    constructor(
        id: number,
        name: string,
        email: string,
        password: string,
        phone: string,
        age: number
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;

        if (age < 18 || age > 60 || !Number.isFinite(age)) {
            throw new Error("Age must be between 18 and 60");
        }

        this.age = age;
    }

    public displayInfo(): void {
        console.log(this.id);
        console.log(this.name);
        console.log(this.email);
        console.log(this.phone);
        console.log(this.age);
    }

    
    public addNotebook(notebook: NoteBook): void {
        this.notebooks.push(notebook);
    }

    public removeNotebook(id: number): void {
        this.notebooks = this.notebooks.filter(
            notebook => notebook.id !== id
        );
    }

    public getNotebooks(): readonly NoteBook[] {
        return [...this.notebooks];
    }
}


//  Admin Class aly by3ml extends 3la User Class

class Admin extends User {

    public manageNotes(notebook: NoteBook, noteId: number): void {
        notebook.removeNote(noteId);
    }
}


//  Note Class 

class Note {
    public id: number;
    public title: string;
    public content: string;
    public userId: User; // da men al no3 user 

    constructor(
        id: number,
        title: string,
        content: string,
        userId: User
    ) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.userId = userId;
    }

    public preview(): string {
        return this.content;
    }
}


//  NoteBook Class

class NoteBook {
    public id: number;
    public name: string;
    private notes: Note[] = [];

    constructor(id: number, name: string) {
        this.id = id;
        this.name = name;
    }

    public addNote(
        id: number,
        title: string,
        content: string,
        user: User
    ): void {
        const note = new Note(id, title, content, user);
        this.notes.push(note);
    }

    public removeNote(id: number): void {
        this.notes = this.notes.filter(
            note => note.id !== id
        );
    }

    public getNotes(): readonly Note[] {
        return [...this.notes];
    }
}


//  Storage Class 

class Storage<T> {
    private items: T[] = [];

    public addItem(item: T): void {
        this.items.push(item);
    }

    public removeItem(item: T): void {
        this.items = this.items.filter(
            currentItem => currentItem !== item
        );
    }

    public getAllItems(): T[] {
        return [...this.items];
    }
}


// Testing ,,,,,,,,,,,,



// Create User

const user = new User(
    1,
    "Perfecto",
    "Perfecto@gmail.com",
    "123456",
    "01234567890",
    28
);

user.displayInfo();


// Create Admin

const admin = new Admin(
    2,
    "Mohamed",
    "admin@gmail.com",
    "123456",
    "01123456789",
    30
);

admin.displayInfo();


// Aggregation

const notebook = new NoteBook(1, "My Notebook");

user.addNotebook(notebook);


// Composition & Association

notebook.addNote(
    1,
    "TypeScript",
    "Today I am learning TypeScript and OOP concepts.",
    user
);

notebook.addNote(
    2,
    "JavaScript",
    "JavaScript is a programming language.",
    user
);

console.log(notebook.getNotes());


// Preview

for (const note of notebook.getNotes()) {
    console.log(note.preview());
}


// Admin manages notes

admin.manageNotes(notebook, 2);


// Generic Storage - User

const userStorage = new Storage<User>();

userStorage.addItem(user);
userStorage.addItem(admin);

console.log(userStorage.getAllItems());


// Generic Storage - Note

const noteStorage = new Storage<Note>();

for (const note of notebook.getNotes()) {
    noteStorage.addItem(note);
}

console.log(noteStorage.getAllItems());


// Generic Storage - Number

const numberStorage = new Storage<number>();

numberStorage.addItem(10);
numberStorage.addItem(20);
numberStorage.removeItem(10);

console.log(numberStorage.getAllItems());


