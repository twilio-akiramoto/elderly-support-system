// Intent: Daily content delivery service for elderly engagement
// Sends motivational quotes + funny pictures to iPhone app every morning
class DailyContentService {
  // Select daily content (quote + image)
  async selectDailyContent() {
    // TODO: Load quotes from Twilio Assets
    // TODO: Select random funny picture
    // TODO: Ensure uniqueness (don't repeat recently shown content)

    return {
      quote: {
        text: 'Every day is a new beginning.',
        author: 'Unknown'
      },
      imageUrl: 'https://placeholder.com/funny-picture.jpg'
    };
  }

  // Deliver content to elderly (push notification + save to DB)
  async deliverDailyContent(elderlyId) {
    const dbManager = require('../../config/database');
    const db = dbManager.getConnection();

    const content = await this.selectDailyContent();

    // Save to database
    db.prepare(`
      INSERT INTO daily_content
        (elderly_id, content_date, quote_text, quote_author, image_url, delivery_status)
      VALUES (?, date('now'), ?, ?, ?, 'SCHEDULED')
    `).run(elderlyId, content.quote.text, content.quote.author, content.imageUrl);

    // TODO: Send push notification to iPhone app
    // TODO: Fallback to email if push fails

    return { success: true, content };
  }

  // Get today's content for elderly
  getTodaysContent(elderlyId) {
    const dbManager = require('../../config/database');
    const db = dbManager.getConnection();

    return db.prepare(`
      SELECT * FROM daily_content
      WHERE elderly_id = ? AND content_date = date('now')
    `).get(elderlyId);
  }
}

module.exports = new DailyContentService();
