const savedActivitiesKey = 'hidden-space-saved-activities';
const datePlanKey = 'hidden-space-date-plan';

function readSavedActivities() {
    const storedActivities = localStorage.getItem(savedActivitiesKey);
    if (storedActivities === null) {
        return [];
    }

    const activities = JSON.parse(storedActivities);
    if (!Array.isArray(activities)) {
        throw new TypeError('Saved activities must be stored as an array.');
    }
    return activities;
}

function writeSavedActivities(activities) {
    localStorage.setItem(savedActivitiesKey, JSON.stringify(activities));
}

function readDatePlan() {
    const storedPlan = localStorage.getItem(datePlanKey);
    if (storedPlan === null) {
        return [];
    }

    const plan = JSON.parse(storedPlan);
    if (!Array.isArray(plan)) {
        throw new TypeError('The date plan must be stored as an array.');
    }
    return plan;
}

function writeDatePlan(activityIds) {
    localStorage.setItem(datePlanKey, JSON.stringify(activityIds));
}

function getActivityFromCard(card) {
    const link = card.querySelector('.card-link');
    const image = card.querySelector('.card-image');
    const name = card.querySelector('.card-heading h2').textContent.trim();

    return {
        id: name,
        name,
        href: link.getAttribute('href'),
        image: image.getAttribute('src'),
        alt: image.alt,
        rating: card.querySelector('.rating').textContent.trim(),
        description: card.querySelector('.card-description').textContent.trim(),
        tags: Array.from(card.querySelectorAll('.card-tags li'), (tag) => tag.textContent.trim()),
        price: card.querySelector('.card-price').textContent.trim()
    };
}

function updateSaveButton(button, activity, isSaved) {
    button.setAttribute('aria-pressed', String(isSaved));
    button.setAttribute(
        'aria-label',
        isSaved ? `Remove ${activity.name} from saved ideas` : `Save ${activity.name}`
    );
}

function updatePlanButton(button, activity, isPlanned) {
    button.setAttribute('aria-pressed', String(isPlanned));
    button.setAttribute(
        'aria-label',
        isPlanned ? `Remove ${activity.name} from your date plan` : `Add ${activity.name} to your date plan`
    );
}

function createTrashIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3');
    svg.append(path);

    return svg;
}

function createPlanButton(activity, isPlanned) {
    const button = document.createElement('button');
    button.className = 'plan-toggle';
    button.type = 'button';
    button.dataset.togglePlan = activity.id;
    updatePlanButton(button, activity, isPlanned);

    const icon = document.createElement('img');
    icon.src = 'images/Heart.svg';
    icon.alt = '';
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    return button;
}

function createRemoveSavedButton(activity) {
    const button = document.createElement('button');
    button.className = 'favorite-remove';
    button.type = 'button';
    button.dataset.removeSavedActivity = activity.id;
    button.setAttribute('aria-label', `Remove ${activity.name} from favourites`);
    button.append(createTrashIcon());
    return button;
}

function createFavoriteCard(activity, plannedIds) {
    const card = document.createElement('article');
    card.className = 'activity-card';

    const link = document.createElement('a');
    link.className = 'card-link';
    link.href = activity.href;

    const image = document.createElement('img');
    image.className = 'card-image';
    image.src = activity.image;
    image.alt = activity.alt;
    image.loading = 'lazy';
    link.append(image);

    const heading = document.createElement('div');
    heading.className = 'card-heading';

    const name = document.createElement('h2');
    name.textContent = activity.name;
    heading.append(name);

    const rating = document.createElement('span');
    rating.className = 'rating';
    rating.textContent = activity.rating;
    heading.append(rating);
    link.append(heading);

    const description = document.createElement('p');
    description.className = 'card-description';
    description.textContent = activity.description;
    link.append(description);

    const tags = document.createElement('ul');
    tags.className = 'card-tags';
    tags.setAttribute('aria-label', 'Categories');
    activity.tags.forEach((tagText) => {
        const tag = document.createElement('li');
        tag.textContent = tagText;
        tags.append(tag);
    });
    link.append(tags);

    const price = document.createElement('p');
    price.className = 'card-price';
    price.textContent = activity.price;
    link.append(price);
    card.append(link);

    const actions = document.createElement('div');
    actions.className = 'favorite-card__actions';
    actions.append(createPlanButton(activity, plannedIds.includes(activity.id)));
    actions.append(createRemoveSavedButton(activity));
    card.append(actions);

    return card;
}

function createPlanCard(activity) {
    const card = document.createElement('article');
    card.className = 'plan-card';

    const link = document.createElement('a');
    link.className = 'plan-card__link';
    link.href = activity.href;

    const image = document.createElement('img');
    image.className = 'plan-card__image';
    image.src = activity.image;
    image.alt = activity.alt;
    image.loading = 'lazy';
    link.append(image);

    const details = document.createElement('div');
    details.className = 'plan-card__details';

    const name = document.createElement('h3');
    name.textContent = activity.name;
    details.append(name);

    const price = document.createElement('p');
    price.textContent = activity.price;
    details.append(price);

    const categories = document.createElement('p');
    categories.textContent = activity.tags.join(' · ');
    details.append(categories);
    link.append(details);
    card.append(link);

    const actions = document.createElement('div');
    actions.className = 'plan-card__actions';

    const removeButton = document.createElement('button');
    removeButton.className = 'plan-card__remove';
    removeButton.type = 'button';
    removeButton.dataset.removeSavedActivity = activity.id;
    removeButton.setAttribute('aria-label', `Remove ${activity.name} from favourites and your date plan`);
    removeButton.append(createTrashIcon());
    actions.append(removeButton);
    card.append(actions);

    return card;
}

const dateIdeaCards = document.querySelectorAll('.date-ideas .activity-card');
const initialSavedActivities = readSavedActivities();
dateIdeaCards.forEach((card) => {
    const activity = getActivityFromCard(card);
    const saveButton = card.querySelector('.card-save');
    updateSaveButton(
        saveButton,
        activity,
        initialSavedActivities.some((savedActivity) => savedActivity.id === activity.id)
    );

    saveButton.addEventListener('click', () => {
        const savedActivities = readSavedActivities();
        const isSaved = savedActivities.some((savedActivity) => savedActivity.id === activity.id);
        const updatedActivities = isSaved
            ? savedActivities.filter((savedActivity) => savedActivity.id !== activity.id)
            : [...savedActivities, activity];

        writeSavedActivities(updatedActivities);
        updateSaveButton(saveButton, activity, !isSaved);
    });
});

const savedCards = document.querySelector('.saved-cards');
const planCards = document.querySelector('.plan-cards');
if (savedCards && planCards) {
    const savedCount = document.querySelector('.saved-count');
    const emptyMessage = document.querySelector('.saved-empty');
    const planCount = document.querySelector('.date-plan-count');
    const planEmptyMessage = document.querySelector('.plan-empty');
    const sealPlanButton = document.querySelector('.seal-plan-button');

    const renderSavedPage = () => {
        const activities = readSavedActivities();
        const plannedIds = readDatePlan().filter((id) =>
            activities.some((activity) => activity.id === id)
        );
        const plannedActivities = plannedIds.map((id) =>
            activities.find((activity) => activity.id === id)
        );

        savedCards.replaceChildren(...activities.map((activity) => createFavoriteCard(activity, plannedIds)));
        planCards.replaceChildren(...plannedActivities.map(createPlanCard));
        savedCount.textContent = `${activities.length} saved ${activities.length === 1 ? 'idea' : 'ideas'}`;
        planCount.textContent = `${plannedActivities.length} ${plannedActivities.length === 1 ? 'stop' : 'stops'}`;
        emptyMessage.hidden = activities.length > 0;
        planEmptyMessage.hidden = plannedActivities.length > 0;
        sealPlanButton.disabled = plannedActivities.length === 0;
    };

    savedCards.addEventListener('storage-refresh', renderSavedPage);

    const togglePlanActivity = (activityId) => {
        const plannedIds = readDatePlan();
        const isPlanned = plannedIds.includes(activityId);
        writeDatePlan(
            isPlanned
                ? plannedIds.filter((id) => id !== activityId)
                : [...plannedIds, activityId]
        );
        renderSavedPage();
    };

    const removeSavedActivity = (activityId) => {
        writeSavedActivities(
            readSavedActivities().filter((activity) => activity.id !== activityId)
        );
        writeDatePlan(readDatePlan().filter((id) => id !== activityId));
        renderSavedPage();
    };

    savedCards.addEventListener('click', (event) => {
        const planButton = event.target.closest('[data-toggle-plan]');
        if (planButton) {
            togglePlanActivity(planButton.dataset.togglePlan);
            return;
        }

        const removeButton = event.target.closest('[data-remove-saved-activity]');
        if (removeButton) {
            removeSavedActivity(removeButton.dataset.removeSavedActivity);
        }
    });

    planCards.addEventListener('click', (event) => {
        const planButton = event.target.closest('[data-toggle-plan]');
        if (planButton) {
            togglePlanActivity(planButton.dataset.togglePlan);
            return;
        }

        const removeButton = event.target.closest('[data-remove-saved-activity]');
        if (removeButton) {
            removeSavedActivity(removeButton.dataset.removeSavedActivity);
        }
    });

    renderSavedPage();
}

const sealedPlanDialog = document.querySelector('.sealed-plan-dialog');
if (sealedPlanDialog) {
    const sealPlanButton = document.querySelector('.seal-plan-button');
    const closeSealedPlanButton = document.querySelector('.sealed-plan-close');
    const sealedPlanActivities = document.querySelector('.sealed-plan-activities');
    const sharePlanButton = document.querySelector('.share-plan-button');
    const shareStatus = document.querySelector('.share-status');
    const sharePlanText = document.querySelector('.share-plan-text');
    const shareEmailLink = document.querySelector('.share-email-link');

    const getPlannedActivities = () => {
        const savedActivities = readSavedActivities();
        return readDatePlan()
            .map((id) => savedActivities.find((activity) => activity.id === id))
            .filter(Boolean);
    };

    const getPlanSummary = (activities) => [
        'A little date',
        '',
        ...activities.flatMap((activity, index) => [
            `${index + 1}. ${activity.name}`,
            activity.description,
            `Price: ${activity.price}`,
            ''
        ])
    ].join('\n');

    sealPlanButton.addEventListener('click', () => {
        const activities = getPlannedActivities();
        sealedPlanActivities.replaceChildren(...activities.map((activity) => {
            const item = document.createElement('li');
            item.textContent = activity.name;
            return item;
        }));
        shareStatus.textContent = '';
        sharePlanText.hidden = true;
        shareEmailLink.hidden = true;
        sealedPlanDialog.showModal();
        document.body.classList.add('modal-open');
    });

    closeSealedPlanButton.addEventListener('click', () => sealedPlanDialog.close());
    sealedPlanDialog.addEventListener('close', () => document.body.classList.remove('modal-open'));

    sharePlanButton.addEventListener('click', async () => {
        const activities = getPlannedActivities();
        const summary = getPlanSummary(activities);
        const subject = 'A little date';
        const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;

        if (typeof navigator.share === 'function') {
            try {
                await navigator.share({ title: subject, text: summary });
                shareStatus.textContent = 'Your date plan was shared.';
                return;
            } catch (error) {
                if (error.name === 'AbortError') {
                    shareStatus.textContent = 'Sharing was cancelled.';
                    return;
                } else {
                    shareStatus.textContent = `Unable to open the share sheet: ${error.message}`;
                }
            }
        }

        sharePlanText.value = summary;
        sharePlanText.hidden = false;
        sharePlanText.focus();
        sharePlanText.select();
        shareEmailLink.href = mailto;
        shareEmailLink.hidden = false;

        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(summary);
                shareStatus.textContent = 'Plan copied. Paste it into a message, or share it by email.';
                return;
            } catch (error) {
                shareStatus.textContent = `Unable to copy the plan: ${error.message}`;
            }
        } else if (!shareStatus.textContent) {
            shareStatus.textContent = 'Copy the selected plan text or share it by email.';
        }
    });
}

const helpButton = document.querySelector('.help-button');
const instructionsDialog = document.querySelector('.instructions-dialog');
if (helpButton && instructionsDialog) {
    const closeInstructionsButton = document.querySelector('.instructions-close');
    let closeInstructionsTimer;

    const closeInstructions = () => {
        instructionsDialog.classList.remove('is-visible');
        window.clearTimeout(closeInstructionsTimer);
        closeInstructionsTimer = window.setTimeout(() => {
            if (instructionsDialog.open) {
                instructionsDialog.close();
            }
        }, 320);
    };

    helpButton.addEventListener('click', () => {
        instructionsDialog.showModal();
        document.body.classList.add('modal-open');
        window.requestAnimationFrame(() => instructionsDialog.classList.add('is-visible'));
    });

    instructionsDialog.addEventListener('click', closeInstructions);
    closeInstructionsButton.addEventListener('click', closeInstructions);
    instructionsDialog.addEventListener('close', () => {
        instructionsDialog.classList.remove('is-visible');
        document.body.classList.remove('modal-open');
        helpButton.focus();
    });
}

window.addEventListener('storage', (event) => {
    if (event.key !== savedActivitiesKey && event.key !== datePlanKey && event.key !== null) {
        return;
    }

    const savedActivities = readSavedActivities();
    dateIdeaCards.forEach((card) => {
        const activity = getActivityFromCard(card);
        updateSaveButton(
            card.querySelector('.card-save'),
            activity,
            savedActivities.some((savedActivity) => savedActivity.id === activity.id)
        );
    });

    if (savedCards && planCards) {
        const refreshEvent = new Event('storage-refresh');
        savedCards.dispatchEvent(refreshEvent);
    }
});
