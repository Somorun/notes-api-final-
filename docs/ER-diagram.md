
erDiagram
    User ||--o{ Note : "создает"
    User ||--o{ Category : "создает"
    Category o|--o{ Note : "содержит"

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        Role role
        datetime createdAt
    }

    Note {
        int id PK
        string title
        string content
        datetime createdAt
        datetime updatedAt
        int userId FK
        int categoryId FK
    }

    Category {
        int id PK
        string name
        int userId FK
    }
