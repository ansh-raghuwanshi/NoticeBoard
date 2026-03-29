const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.sendNoticeNotification = functions.firestore
  .document('notices/{noticeId}')
  .onCreate(async (snap, context) => {
    const notice = snap.data();
    const category = notice.category;

    // Get all subscribers for this category
    const subscribersSnapshot = await admin.firestore()
      .collection('subscribers')
      .where('subscribedCategories', 'array-contains', category)
      .get();

    if (subscribersSnapshot.empty) {
      console.log('No subscribers to notify for category:', category);
      return null;
    }

    const tokens = [];
    subscribersSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.token) tokens.push(data.token);
    });

    if (tokens.length === 0) return null;

    const payload = {
      notification: {
        title: `📌 New ${notice.category} Notice`,
        body: notice.title,
        icon: '/vite.svg', // Assuming hosted on same domain
      },
      data: {
        noticeId: context.params.noticeId,
        click_action: '/'
      }
    };

    try {
      // Send to all tokens
      const response = await admin.messaging().sendToDevice(tokens, payload);
      console.log('Successfully sent notifications:', response);
      
      // Cleanup expired/invalid tokens
      response.results.forEach((result, index) => {
        const error = result.error;
        if (error) {
          console.error('Failure sending notification to', tokens[index], error);
          if (error.code === 'messaging/invalid-registration-token' ||
              error.code === 'messaging/registration-token-not-registered') {
             // Remove invalid tokens from DB
             subscribersSnapshot.docs[index].ref.delete();
          }
        }
      });
      return response;
    } catch (error) {
      console.error('Error sending push notifications:', error);
      return null;
    }
  });
