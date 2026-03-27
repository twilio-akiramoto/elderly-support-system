# Family Management API - Integration Guide

## Base URL
```
http://localhost:3000/api
```

## Authentication

All family endpoints require authentication. Include the access token in the Authorization header:

```
Authorization: Bearer <your_access_token>
```

---

## Family Endpoints

### 1. Create Family
**POST** `/api/families`

**Request:**
```json
{
  "name": "Kiramoto Family"
}
```

**Response (201):**
```json
{
  "success": true,
  "family": {
    "id": 2,
    "name": "Kiramoto Family",
    "createdBy": 1,
    "createdAt": "2026-03-12 21:04:42",
    "creatorName": "Alberto Kiramoto",
    "role": "ADMIN"
  }
}
```

**Permissions:** Any authenticated user

---

### 2. List Your Families
**GET** `/api/families`

**Response (200):**
```json
{
  "success": true,
  "families": [
    {
      "id": 2,
      "name": "Kiramoto Family",
      "role": "ADMIN",
      "relationship": null,
      "memberCount": 1,
      "elderlyCount": 2,
      "createdAt": "2026-03-12 21:04:42"
    }
  ]
}
```

**Permissions:** Any authenticated user

---

### 3. Get Family Details
**GET** `/api/families/:familyId`

**Response (200):**
```json
{
  "success": true,
  "family": {
    "id": 2,
    "name": "Kiramoto Family",
    "createdBy": 1,
    "createdAt": "2026-03-12 21:04:42",
    "userRole": "ADMIN",
    "members": [
      {
        "id": 3,
        "userId": 1,
        "name": "Alberto Kiramoto",
        "email": "akiramot@gmail.com",
        "phone": "+14697348516",
        "role": "ADMIN",
        "relationship": null,
        "joinedAt": "2026-03-12 21:04:42"
      }
    ],
    "elderly": [
      {
        "id": 2,
        "name": "Tacaco Kiramoto",
        "dateOfBirth": null,
        "phone": null,
        "timezone": "America/Los_Angeles",
        "createdAt": "2026-03-12 21:05:45"
      }
    ]
  }
}
```

**Permissions:** Family members only

---

### 4. Update Family Name
**PATCH** `/api/families/:familyId`

**Request:**
```json
{
  "name": "New Family Name"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Family updated successfully"
}
```

**Permissions:** ADMIN only

---

### 5. Delete Family
**DELETE** `/api/families/:familyId`

**Response (200):**
```json
{
  "success": true,
  "message": "Family deleted successfully"
}
```

**Restrictions:**
- Cannot delete family with elderly profiles (remove elderly first)
- ADMIN only

---

## Member Management

### 6. Add Family Member
**POST** `/api/families/:familyId/members`

**Request:**
```json
{
  "email": "caregiver@example.com",
  "role": "CAREGIVER",
  "relationship": "Daughter"
}
```

**Roles:** `ADMIN`, `CAREGIVER`, `SUPPORTER`

**Response (201):**
```json
{
  "success": true,
  "member": {
    "id": 2,
    "userId": 3,
    "name": "Jane Caregiver",
    "email": "caregiver@example.com",
    "role": "CAREGIVER",
    "relationship": "Daughter"
  }
}
```

**Permissions:** ADMIN only

---

### 7. Update Member
**PATCH** `/api/families/:familyId/members/:memberId`

**Request:**
```json
{
  "role": "ADMIN",
  "relationship": "Son"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Member updated successfully"
}
```

**Restrictions:**
- Cannot change your own role
- ADMIN only

---

### 8. Remove Member
**DELETE** `/api/families/:familyId/members/:memberId`

**Response (200):**
```json
{
  "success": true,
  "message": "Member removed successfully"
}
```

**Restrictions:**
- Cannot remove yourself (use leave endpoint)
- Cannot remove last ADMIN
- ADMIN only

---

### 9. Leave Family
**POST** `/api/families/:familyId/leave`

**Response (200):**
```json
{
  "success": true,
  "message": "You have left the family"
}
```

**Restrictions:**
- Cannot leave as last ADMIN (transfer admin role first)
- Any member

---

## Elderly Profile Management

### 10. Add Elderly Profile
**POST** `/api/families/:familyId/elderly`

**Request:**
```json
{
  "name": "Tacaco Kiramoto",
  "dateOfBirth": "1950-01-15",
  "phone": "+14155559999",
  "timezone": "America/Los_Angeles"
}
```

**Required:** `name` (minimum 2 characters)
**Optional:** `dateOfBirth` (YYYY-MM-DD), `phone`, `timezone`

**Response (201):**
```json
{
  "success": true,
  "elderly": {
    "id": 2,
    "familyGroupId": 2,
    "name": "Tacaco Kiramoto",
    "dateOfBirth": "1950-01-15",
    "phone": "+14155559999",
    "timezone": "America/Los_Angeles",
    "createdAt": "2026-03-12 21:05:45"
  }
}
```

**Permissions:** ADMIN or CAREGIVER

---

### 11. List Elderly Profiles
**GET** `/api/families/:familyId/elderly`

**Response (200):**
```json
{
  "success": true,
  "elderly": [
    {
      "id": 2,
      "familyGroupId": 2,
      "name": "Tacaco Kiramoto",
      "dateOfBirth": "1950-01-15",
      "phone": "+14155559999",
      "timezone": "America/Los_Angeles",
      "createdAt": "2026-03-12 21:05:45",
      "updatedAt": "2026-03-12 21:05:45"
    }
  ]
}
```

**Permissions:** Any family member

---

## Role Hierarchy & Permissions

### ADMIN (highest)
- ✅ Create/update/delete family
- ✅ Add/remove/update members
- ✅ Add elderly profiles
- ✅ View all family data
- ✅ Trigger alerts

### CAREGIVER
- ❌ Cannot manage family settings
- ❌ Cannot manage members
- ✅ Add elderly profiles
- ✅ View all family data
- ✅ Trigger alerts

### SUPPORTER (lowest)
- ❌ Cannot manage family/members
- ❌ Cannot add elderly profiles
- ✅ View all family data
- ✅ Trigger alerts

---

## Error Responses

All endpoints return consistent error format:

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Family name must be between 2 and 100 characters"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": "Access token required"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": "Admin role required for this action"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "Endpoint not found"
}
```

---

## iOS Swift Example

```swift
struct FamilyService {
    let baseURL = "http://localhost:3000/api"
    var accessToken: String

    // Create family
    func createFamily(name: String) async throws -> Family {
        let url = URL(string: "\(baseURL)/families")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("Bearer \(accessToken)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        let body = ["name": name]
        request.httpBody = try JSONEncoder().encode(body)

        let (data, _) = try await URLSession.shared.data(for: request)
        let response = try JSONDecoder().decode(FamilyResponse.self, from: data)
        return response.family
    }

    // List families
    func getFamilies() async throws -> [FamilySummary] {
        let url = URL(string: "\(baseURL)/families")!
        var request = URLRequest(url: url)
        request.setValue("Bearer \(accessToken)", forHTTPHeaderField: "Authorization")

        let (data, _) = try await URLSession.shared.data(for: request)
        let response = try JSONDecoder().decode(FamiliesResponse.self, from: data)
        return response.families
    }

    // Add elderly profile
    func addElderly(familyId: Int, name: String, phone: String?, dateOfBirth: String?) async throws -> Elderly {
        let url = URL(string: "\(baseURL)/families/\(familyId)/elderly")!
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("Bearer \(accessToken)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        let body: [String: Any?] = [
            "name": name,
            "phone": phone,
            "dateOfBirth": dateOfBirth
        ]
        request.httpBody = try JSONSerialization.data(withJSONObject: body.compactMapValues { $0 })

        let (data, _) = try await URLSession.shared.data(for: request)
        let response = try JSONDecoder().decode(ElderlyResponse.self, from: data)
        return response.elderly
    }
}

// Models
struct FamilyResponse: Codable {
    let success: Bool
    let family: Family
}

struct Family: Codable {
    let id: Int
    let name: String
    let role: String
    let createdAt: String
}
```

---

## React/JavaScript Example

```javascript
class FamilyAPI {
  constructor(accessToken) {
    this.baseURL = 'http://localhost:3000/api';
    this.accessToken = accessToken;
  }

  // Create family
  async createFamily(name) {
    const response = await fetch(`${this.baseURL}/families`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name })
    });
    return await response.json();
  }

  // List families
  async getFamilies() {
    const response = await fetch(`${this.baseURL}/families`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`
      }
    });
    return await response.json();
  }

  // Get family details
  async getFamilyDetails(familyId) {
    const response = await fetch(`${this.baseURL}/families/${familyId}`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`
      }
    });
    return await response.json();
  }

  // Add elderly profile
  async addElderly(familyId, elderlyData) {
    const response = await fetch(`${this.baseURL}/families/${familyId}/elderly`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(elderlyData)
    });
    return await response.json();
  }

  // Add family member
  async addMember(familyId, memberData) {
    const response = await fetch(`${this.baseURL}/families/${familyId}/members`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(memberData)
    });
    return await response.json();
  }
}

// Usage
const api = new FamilyAPI(accessToken);

// Create family and add elderly
const family = await api.createFamily('Kiramoto Family');
const elderly = await api.addElderly(family.family.id, {
  name: 'Tacaco Kiramoto',
  phone: '+14155559999',
  timezone: 'America/Los_Angeles'
});
```

---

## Testing with curl

```bash
# 1. Login
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "akiramot@gmail.com", "password": "kazutaka"}' \
  -s | jq -r '.tokens.accessToken')

# 2. Create family
curl -X POST http://localhost:3000/api/families \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "Test Family"}' | jq .

# 3. List families
curl -X GET http://localhost:3000/api/families \
  -H "Authorization: Bearer $TOKEN" | jq .

# 4. Add elderly profile
curl -X POST http://localhost:3000/api/families/2/elderly \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Grandma Maria",
    "phone": "+14155559999",
    "dateOfBirth": "1950-01-15"
  }' | jq .
```

---

## Your Current Setup

**Your Account:**
- Email: akiramot@gmail.com
- User ID: 1
- Phone Verified: ✅

**Your Family:**
- Family ID: 2
- Name: Kiramoto Family
- Your Role: ADMIN

**Elderly Profiles:**
- ID: 2 - Tacaco Kiramoto
- ID: 3 - Hiroshi Kiramoto

**Ready to integrate!** 🚀
