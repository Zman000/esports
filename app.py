from flask import jsonify
from flask import Flask, render_template, request, redirect, url_for
import mysql.connector
from mysql.connector import Error

app = Flask(__name__)

def create_connection():
    try:
        connection = mysql.connector.connect(
            host='localhost', 
            database='esports_db', 
            user='root', 
            password=''
        )
        return connection
    except Error as e:
        print(f"Error: {e}")
        return None

# --- Main Login Page Route ---
@app.route('/', methods=['GET', 'POST'])
def index():
    error_msg = None # Default state: no errors
    
    # If the user clicked the 'Login' button:
    if request.method == 'POST':
        email_entered = request.form.get('email')
        password_entered = request.form.get('password')
        
        conn = create_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            
            # Securely check the database for matching credentials
            # We JOIN Admin and User to match the email with the password
            query = """
                SELECT a.admin_id 
                FROM Admin a
                JOIN User u ON a.user_id = u.user_id
                WHERE a.email = %s AND u.password = %s
            """
            cursor.execute(query, (email_entered, password_entered))
            result = cursor.fetchone() # Fetch the matching row (if it exists)
            
            conn.close()
            
            if result:
                # Login Success! Send them to the Admin page
                return redirect(url_for('admin_dashboard'))
            else:
                # Login Failed! Show the error
                error_msg = "Invalid email or password. Please try again."

    # If it's a normal page visit (GET), just show the login screen
    return render_template('index.html', error_msg=error_msg)


# --- Admin Dashboard Route ---
@app.route('/admin')
def admin_dashboard():
    return render_template('admin_dashboard.html')


# --- Public User Route (Placeholder) ---
@app.route('/user')
def user_dashboard():
    return "<h1>User Dashboard Coming Soon!</h1><a href='/'>Go Back</a>"

# --- API Route for Search ---
@app.route('/api/search', methods=['GET'])
def search_db():
    query_string = request.args.get('q', '')
    
    if not query_string or len(query_string) < 2:
        return jsonify([]) 
        
    conn = create_connection()
    if conn:
        cursor = conn.cursor(dictionary=True)
        
        # We use DATE_FORMAT to prevent JSON serialization errors in Flask
        sql_query = """
            SELECT 
                m.match_id, 
                t1.name AS team1_name, 
                t2.name AS team2_name, 
                trn.name AS tournament_name,
                DATE_FORMAT(m.date, '%Y-%m-%d') AS date 
            FROM `Match` m
            JOIN Team t1 ON m.team1_id = t1.team_id
            JOIN Team t2 ON m.team2_id = t2.team_id
            JOIN Tournament trn ON m.tournament_id = trn.tournament_id
            WHERE t1.name LIKE %s 
               OR t2.name LIKE %s
               OR trn.name LIKE %s
            LIMIT 10
        """
        
        search_term = f"%{query_string}%" 
        
        try:
            # We pass the search_term three times because there are three %s placeholders
            cursor.execute(sql_query, (search_term, search_term, search_term))
            results = cursor.fetchall()
            return jsonify(results)
        except Error as e:
            print(f"Database error during search: {e}")
            return jsonify({"error": "Search failed"}), 500
        finally:
            conn.close()
            
    return jsonify({"error": "Database connection failed"}), 500

if __name__ == '__main__':
    app.run(debug=True)