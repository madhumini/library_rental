
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Book from "../models/Book.js";

dotenv.config();

const books = [

    {
        title: "The Alchemist",
        author: "Paulo Coelho",
        description: "A young shepherd travels in search of his personal legend and discovers the meaning of life.",
        category: "Fiction",
        formats: [
            { format: "Hardcover", availableCopies: 5 },
            { format: "Paperback", availableCopies: 8 }
        ]
    },

    {
        title: "Harry Potter and the Philosopher's Stone",
        author: "J.K. Rowling",
        description: "A young wizard discovers his magical identity and begins his journey at Hogwarts.",
        category: "Fiction",
        formats: [
            { format: "Hardcover", availableCopies: 4 },
            { format: "Paperback", availableCopies: 10 }
        ]
    },

    {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        description: "A novel exploring wealth, love and the American Dream during the 1920s.",
        category: "Fiction",
        formats: [
            { format: "Paperback", availableCopies: 7 }
        ]
    },

    {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        description: "A story about justice, racism and childhood in a small American town.",
        category: "Fiction",
        formats: [
            { format: "Hardcover", availableCopies: 3 },
            { format: "Paperback", availableCopies: 6 }
        ]
    },

    {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        description: "A classic novel about relationships, marriage and social expectations.",
        category: "Fiction",
        formats: [
            { format: "Paperback", availableCopies: 8 }
        ]
    },

    {
        title: "Atomic Habits",
        author: "James Clear",
        description: "A practical guide to building good habits and breaking bad habits.",
        category: "Non-Fiction",
        formats: [
            { format: "Hardcover", availableCopies: 5 },
            { format: "E-Book", availableCopies: 10 }
        ]
    },

    {
        title: "The Power of Now",
        author: "Eckhart Tolle",
        description: "A self-help book about mindfulness and living in the present moment.",
        category: "Non-Fiction",
        formats: [
            { format: "Paperback", availableCopies: 6 }
        ]
    },

    {
        title: "Rich Dad Poor Dad",
        author: "Robert T. Kiyosaki",
        description: "A personal finance book discussing financial education and wealth building.",
        category: "Non-Fiction",
        formats: [
            { format: "Hardcover", availableCopies: 4 },
            { format: "Paperback", availableCopies: 7 }
        ]
    },

    {
        title: "The Psychology of Money",
        author: "Morgan Housel",
        description: "Explores how people think about money, investing and financial decisions.",
        category: "Non-Fiction",
        formats: [
            { format: "Paperback", availableCopies: 9 },
            { format: "E-Book", availableCopies: 10 }
        ]
    },

    {
        title: "Deep Work",
        author: "Cal Newport",
        description: "Explains how focused work can improve productivity and professional success.",
        category: "Non-Fiction",
        formats: [
            { format: "Hardcover", availableCopies: 3 }
        ]
    },

    {
        title: "Clean Code",
        author: "Robert C. Martin",
        description: "A software engineering book about writing readable and maintainable code.",
        category: "Academic",
        formats: [
            { format: "Hardcover", availableCopies: 5 },
            { format: "E-Book", availableCopies: 10 }
        ]
    },

    {
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        description: "A comprehensive textbook covering algorithms and computational problem solving.",
        category: "Academic",
        formats: [
            { format: "Hardcover", availableCopies: 3 }
        ]
    },

    {
        title: "Database System Concepts",
        author: "Abraham Silberschatz",
        description: "A textbook covering database architecture, SQL and database management.",
        category: "Academic",
        formats: [
            { format: "Hardcover", availableCopies: 4 },
            { format: "E-Book", availableCopies: 8 }
        ]
    },

    {
        title: "Operating System Concepts",
        author: "Abraham Silberschatz",
        description: "An academic introduction to operating systems and their fundamental concepts.",
        category: "Academic",
        formats: [
            { format: "Paperback", availableCopies: 5 }
        ]
    },

    {
        title: "Computer Networking",
        author: "James Kurose",
        description: "A textbook explaining computer networks and Internet communication protocols.",
        category: "Academic",
        formats: [
            { format: "Hardcover", availableCopies: 2 },
            { format: "Paperback", availableCopies: 5 }
        ]
    },

    {
        title: "One Piece Volume 1",
        author: "Eiichiro Oda",
        description: "The beginning of Monkey D. Luffy's adventure to become the Pirate King.",
        category: "Comics",
        formats: [
            { format: "Paperback", availableCopies: 10 }
        ]
    },

    {
        title: "Naruto Volume 1",
        author: "Masashi Kishimoto",
        description: "A young ninja dreams of becoming the leader of his village.",
        category: "Comics",
        formats: [
            { format: "Paperback", availableCopies: 8 }
        ]
    },

    {
        title: "Batman: Year One",
        author: "Frank Miller",
        description: "A comic book exploring the early days of Batman in Gotham City.",
        category: "Comics",
        formats: [
            { format: "Hardcover", availableCopies: 4 }
        ]
    },

    {
        title: "Spider-Man: Blue",
        author: "Jeph Loeb",
        description: "A superhero graphic novel exploring Peter Parker's memories and relationships.",
        category: "Comics",
        formats: [
            { format: "Paperback", availableCopies: 6 }
        ]
    },

    {
        title: "Death Note Volume 1",
        author: "Tsugumi Ohba",
        description: "A student discovers a mysterious notebook that can cause the death of anyone whose name is written in it.",
        category: "Comics",
        formats: [
            { format: "Paperback", availableCopies: 7 }
        ]
    }

];

const seedBooks = async () => {

    try {

        await connectDB();

        const operations = books.map(book => ({
            updateOne: {
                filter: {
                    title: book.title,
                    author: book.author
                },
                update: {
                    $setOnInsert: book
                },
                upsert: true
            }
        }));

        const result = await Book.bulkWrite(operations);

        console.log("Book seeding completed");
        console.log("Inserted:", result.upsertedCount);
        console.log("Existing books:", result.matchedCount);

    } catch (error) {

        console.error("Seeding failed:", error);

    } finally {

        await mongoose.disconnect();

    }
};

seedBooks();
